import { CreativeSkillCategory, CreativeSkill } from '../types.js';

export const SKILL_CATEGORIES_DATA: CreativeSkillCategory[] = [
  {
    "id": "cat_visual_arts",
    "name": "Arts Visuels & Métiers d'Art",
    "description": "Plasticien, Peintre / Muraliste, Sculpteur, Céramiste, Vitrailliste, Graveur, Joaillier, Ferronnier d’art, Ébéniste, Souffleur de verre, Calligraphe, Restaurateur d’art.",
    "display_order": 1,
    "icon_name": "Palette"
  },
  {
    "id": "cat_audiovisual",
    "name": "Cinéma & Audiovisuel",
    "description": "Réalisateur, Scénariste, Directeur de la Photographie, Cadreur, Monteur, Bruiteur / Foley, Mixeur Son, Chef Décorateur, Costumier / SFX, Storyboarder, Étalonneur, Superviseur VFX, Showrunner.",
    "display_order": 2,
    "icon_name": "Film"
  },
  {
    "id": "cat_music_audio",
    "name": "Musique & Création Sonore",
    "description": "Compositeur / Orchestrateur, Auteur-Compositeur-Interprète, Arrangeur, Beatmaker / Producteur Musical, Sound Designer, Directeur Artistique Musical / A&R, Producteur Électro / DJ, Luthier, Music Supervisor.",
    "display_order": 3,
    "icon_name": "Music"
  },
  {
    "id": "cat_performing_arts",
    "name": "Arts Vivants & Scénographie",
    "description": "Metteur en scène, Chorégraphe, Dramaturge, Scénographe, Créateur Lumière, Interprète / Comédien / Danseur, Artiste de Cirque / Marionnettiste, Illusionniste.",
    "display_order": 4,
    "icon_name": "Sparkles"
  },
  {
    "id": "cat_publishing",
    "name": "Édition & Littérature",
    "description": "Romancier / Auteur de fiction, Poète / Parolier, Traducteur littéraire, Directeur éditorial, Éditeur BD / Roman graphique, Designer de couvertures de livres.",
    "display_order": 5,
    "icon_name": "BookOpen"
  },
  {
    "id": "cat_graphic_illustration",
    "name": "Illustration, BD & Graphisme",
    "description": "Illustrateur Éditorial & Presse, Dessinateur BD / Mangaka, Coloriste & Lettreur BD, Designer Graphique, Concept Artist, Matte Painter, Créateur de caractères / Typographe.",
    "display_order": 6,
    "icon_name": "PenTool"
  },
  {
    "id": "cat_fashion_textile",
    "name": "Mode, Couture & Textile",
    "description": "Styliste / Designer Mode, Modéliste / Patronnier, Tailleur Haute Couture, Designer Textile & Matériaux, Designer Maroquinerie & Accessoires, Chapelier / Modiste, Maître Brodeur / Plumassier, Prévisionniste Tendances.",
    "display_order": 7,
    "icon_name": "Scissors"
  },
  {
    "id": "cat_videogames_digital",
    "name": "Jeu Vidéo, 3D & Art Numérique",
    "description": "Game Designer, Level Designer, Narrative Designer, Artiste 3D Personnages & Environnements, Animateur 2D/3D, Technical Artist & Rigging, Pixel / Voxel Artist, Creative Technologist / Creative Coder.",
    "display_order": 8,
    "icon_name": "Gamepad2"
  },
  {
    "id": "cat_product_spatial",
    "name": "Design Produit, Spatial & Sensoriel",
    "description": "Designer Industriel & Produit, Designer Mobilier & Objets, Architecte d’Intérieur, Designer Packaging Structurel, Créateur de Parfums (Nez), Designer Culinaire, Paysagiste & Design Urbain.",
    "display_order": 9,
    "icon_name": "Box"
  },
  {
    "id": "cat_advertising_brand",
    "name": "Publicité, Marque & Motion",
    "description": "Concepteur-Rédacteur, Directeur de Création Publicitaire, Stratège Identité de Marque, Motion Graphics Designer, UX / UI Digital Product Designer.",
    "display_order": 10,
    "icon_name": "Megaphone"
  },
  {
    "id": "cat_arch_heritage",
    "name": "Architecture, Patrimoine & Musées",
    "description": "Architecte / Concepteur Structurel, Architecte du Patrimoine & Restauration, Scénographe Muséal, Commissaire d’Exposition.",
    "display_order": 11,
    "icon_name": "Landmark"
  },
  {
    "id": "cat_media_journalism",
    "name": "Médias, Podcast & Journalisme",
    "description": "Journaliste Vidéo / Documentariste, Producteur de Podcasts, Créateur Vidéo & Animateur d’Émission, Dessinateur de Presse & Caricaturiste.",
    "display_order": 12,
    "icon_name": "Radio"
  }
];

export const CREATIVE_SKILLS_DATA: CreativeSkill[] = [
  {
    "id": "skill_fine_artist",
    "category_id": "cat_visual_arts",
    "name": "Visual / Fine Artist",
    "slug": "visual-fine-artist",
    "description": "Creates conceptual and physical fine art installations, gallery exhibits, and museum collections.",
    "capabilities": [
      "Conceptual Art",
      "Spatial Installation",
      "Exhibition Design"
    ],
    "typical_deliverables": [
      "Monumental Art Piece",
      "Gallery Collection",
      "Exhibition Concept"
    ],
    "typical_services": [
      "Artistic Commission",
      "Site-Specific Installation",
      "Curated Residency"
    ],
    "industries": [
      "Museums",
      "Luxury Real Estate",
      "Cultural Foundations"
    ],
    "business_problems": [
      "Sterile Corporate Spaces",
      "Lack of Brand Heritage Depth"
    ],
    "creative_methods": [
      "Mixed Media",
      "Material Exploration"
    ],
    "output_types": [
      "Physical Sculpture",
      "Installation Blueprint"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_painter_muralist",
    "category_id": "cat_visual_arts",
    "name": "Painter / Muralist",
    "slug": "painter-muralist",
    "description": "Large-scale public architectural murals, oil paintings, trompe-l’œil, and corporate canvas artworks.",
    "capabilities": [
      "Architectural Murals",
      "Oil & Acrylic Technique",
      "Perspective & Scale"
    ],
    "typical_deliverables": [
      "Public Façade Mural",
      "Executive Suite Canvas",
      "Fresco Collection"
    ],
    "typical_services": [
      "Architectural Muralism",
      "Bespoke Canvas Painting"
    ],
    "industries": [
      "Hospitality",
      "Urban Planning",
      "Architecture"
    ],
    "business_problems": [
      "Impersonal Urban Concrete",
      "Generic Office Environments"
    ],
    "creative_methods": [
      "Trompe-l’œil",
      "Glazing Techniques"
    ],
    "output_types": [
      "Architectural Mural",
      "Physical Canvas"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_sculptor",
    "category_id": "cat_visual_arts",
    "name": "Sculptor",
    "slug": "sculptor",
    "description": "3D physical sculpting in bronze, marble, titanium, mass-timber, and kinetic engineered forms.",
    "capabilities": [
      "Subtractive & Additive Sculpting",
      "Kinetic Balancing",
      "Foundry Casting"
    ],
    "typical_deliverables": [
      "Monumental Bronze Sculpture",
      "Kinetic Mobiles",
      "Marble Relief"
    ],
    "typical_services": [
      "Public Space Monument",
      "Corporate Trophy Series"
    ],
    "industries": [
      "Luxury Goods",
      "Public Infrastructure",
      "Automotive"
    ],
    "business_problems": [
      "Lack of Tactile Prestige",
      "Unmemorable Headquarters Entryway"
    ],
    "creative_methods": [
      "Lost-Wax Casting",
      "Direct Stone Carving"
    ],
    "output_types": [
      "Monumental Bronze",
      "Engineered Kinetic Form"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_ceramicist",
    "category_id": "cat_visual_arts",
    "name": "Ceramicist / Potter",
    "slug": "ceramicist-potter",
    "description": "High-fire stoneware, porcelain tableware collections, and architectural terracotta tile systems.",
    "capabilities": [
      "Wheel Throwing",
      "Glaze Chemistry",
      "Kiln Pyrometry"
    ],
    "typical_deliverables": [
      "Michelin Tableware Suite",
      "Terracotta Cladding",
      "Porcelain Vessel"
    ],
    "typical_services": [
      "Custom Hospitality Dinnerware",
      "Architectural Facade Ceramics"
    ],
    "industries": [
      "Gastronomy",
      "Interior Architecture",
      "Luxury Retail"
    ],
    "business_problems": [
      "Mass-Produced Tableware Blandness",
      "Sterile Wall Textures"
    ],
    "creative_methods": [
      "Raku Firing",
      "Ash Glazing"
    ],
    "output_types": [
      "Porcelain Suite",
      "Ceramic Tile Matrix"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_stained_glass",
    "category_id": "cat_visual_arts",
    "name": "Stained Glass / Mosaic Artist",
    "slug": "stained-glass-mosaic-artist",
    "description": "Leaded stained glass windows, glass fusing, and Roman/Venetian micro-mosaic installations.",
    "capabilities": [
      "Lead Came Assembly",
      "Glass Slumping",
      "Tesserae Precision Setting"
    ],
    "typical_deliverables": [
      "Cathedral Restoration Glass",
      "Venetian Glass Mosaic",
      "Fitted Skylight"
    ],
    "typical_services": [
      "Heritage Glass Restoration",
      "Bespoke Luxury Mosaic"
    ],
    "industries": [
      "Heritage Sites",
      "Luxury Yachts",
      "Sacred Architecture"
    ],
    "business_problems": [
      "Historic Window Deterioration",
      "Flat Lighting Quality"
    ],
    "creative_methods": [
      "Grisaille Painting",
      "Smalti Cutting"
    ],
    "output_types": [
      "Leaded Panel",
      "Glass Mosaic Wall"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_printmaker",
    "category_id": "cat_visual_arts",
    "name": "Printmaker / Engraver / Lithographer",
    "slug": "printmaker-engraver-lithographer",
    "description": "Fine art etching, woodcut, stone lithography, and archival letterpress limited editions.",
    "capabilities": [
      "Copperplate Intaglio",
      "Limestone Lithography",
      "Relief Woodcut"
    ],
    "typical_deliverables": [
      "Numbered Art Portfolio",
      "Intaglio Security Certificate",
      "Lithograph Suite"
    ],
    "typical_services": [
      "Limited Edition Publishing",
      "Fine Art Printmaking"
    ],
    "industries": [
      "Art Publishing",
      "Finance & Securities",
      "Wineries & Spirits"
    ],
    "business_problems": [
      "Counterfeit Vulnerability",
      "Lack of Archival Tangibility"
    ],
    "creative_methods": [
      "Aquatint",
      "Chine-collé"
    ],
    "output_types": [
      "Archival Print Series",
      "Custom Watermarked Paper"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_jeweler_goldsmith",
    "category_id": "cat_visual_arts",
    "name": "Jeweler / Goldsmith / Metalsmith",
    "slug": "jeweler-goldsmith-metalsmith",
    "description": "Haute joaillerie creation, precious gem setting, platinum metallurgy, and bespoke insignia design.",
    "capabilities": [
      "Micro-Pavé Setting",
      "Lost-Wax Micro Casting",
      "Gold Alloying"
    ],
    "typical_deliverables": [
      "Haute Joaillerie Parure",
      "Precious Metal Insignia",
      "Bespoke Ring"
    ],
    "typical_services": [
      "Bespoke High Jewelry Commission",
      "Diplomatic Medal Crafting"
    ],
    "industries": [
      "Haute Joaillerie",
      "Diplomatic Protocol",
      "Luxury Collectibles"
    ],
    "business_problems": [
      "Commoditized Jewelry Catalog",
      "Inadequate Protocol Regalia"
    ],
    "creative_methods": [
      "Repoussé",
      "Granulation"
    ],
    "output_types": [
      "Platinum & Diamond Piece",
      "Gold Insignia"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_ironworker_blacksmith",
    "category_id": "cat_visual_arts",
    "name": "Artistic Blacksmith / Ironworker",
    "slug": "artistic-blacksmith-ironworker",
    "description": "Hand-forged architectural ironwork, Damascus steel folding, decorative gates, and titanium forge craft.",
    "capabilities": [
      "Damascus Folding",
      "Anvil Forging",
      "Thermal Patination"
    ],
    "typical_deliverables": [
      "Palace Entry Gate",
      "Forged Damascus Steel Railing",
      "Sculptural Balustrade"
    ],
    "typical_services": [
      "Monumental Ironwork",
      "Bespoke Damascus Hardware"
    ],
    "industries": [
      "Historic Palaces",
      "High-End Architecture",
      "Private Estates"
    ],
    "business_problems": [
      "Standardized Low-Quality Hardware",
      "Perimeter Aesthetic Harshness"
    ],
    "creative_methods": [
      "Traditional Fire Welding",
      "Hot Chisel Carving"
    ],
    "output_types": [
      "Forged Wrought Iron Gates",
      "Damascus Blade/Handle"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_cabinetmaker",
    "category_id": "cat_visual_arts",
    "name": "Fine Cabinetmaker / Wood Artist",
    "slug": "fine-cabinetmaker-wood-artist",
    "description": "Bespoke marquetry, rare exotic veneer matching, and museum-grade solid mass-timber furniture.",
    "capabilities": [
      "Boulle Marquetry",
      "Hand Dovetailing",
      "French Polishing"
    ],
    "typical_deliverables": [
      "Marquetry Executive Desk",
      "Acoustic Wood Paneling",
      "Bespoke Armoire"
    ],
    "typical_services": [
      "Haute Ébénisterie",
      "Acoustic Architectural Woodwork"
    ],
    "industries": [
      "Superyachts",
      "Private Aviation",
      "Executive Headquarters"
    ],
    "business_problems": [
      "Modular Particleboard Degradation",
      "Poor Acoustic Resonance in Boardrooms"
    ],
    "creative_methods": [
      "Bookmatched Veneering",
      "Shellac Shellacking"
    ],
    "output_types": [
      "Finished Wood Masterpiece",
      "Custom Joinery Blueprints"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_glassblower",
    "category_id": "cat_visual_arts",
    "name": "Glassblower",
    "slug": "glassblower",
    "description": "Molten free-blown crystal chandeliers, sculptural art glass vessels, and laboratory quartz instruments.",
    "capabilities": [
      "Furnace Gathering",
      "Optic Mold Blowing",
      "Hot Sculpting"
    ],
    "typical_deliverables": [
      "Monumental Crystal Chandelier",
      "Blown Glass Art Flacons",
      "Sculptural Goblet"
    ],
    "typical_services": [
      "Custom Lighting Sculpture",
      "Luxury Perfume Flacon Design"
    ],
    "industries": [
      "High Luxury Perfumery",
      "Hospitality Illumination",
      "Galleries"
    ],
    "business_problems": [
      "Generic Molded Glassware",
      "Uninspired Lighting Luminance"
    ],
    "creative_methods": [
      "Incalmo",
      "Filigrana / Reticello"
    ],
    "output_types": [
      "Free-Blown Crystal Sculpture",
      "Custom Luminaire Assembly"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_calligrapher",
    "category_id": "cat_visual_arts",
    "name": "Calligrapher / Lettering Artist",
    "slug": "calligrapher-lettering-artist",
    "description": "Master hand lettering, diplomatic parchment treaties, illuminated manuscripts, and bespoke brand logotypes.",
    "capabilities": [
      "Broad-Edge & Pointed Pen",
      "Gold Leaf Illumination",
      "Parchment Preparation"
    ],
    "typical_deliverables": [
      "Illuminated Charter",
      "Handmade Diplomatic Treaty",
      "Custom Calligraphic Monogram"
    ],
    "typical_services": [
      "Diplomatic Calligraphy",
      "Luxury Brand Master Signature"
    ],
    "industries": [
      "State Protocol",
      "Haute Horlogerie",
      "Luxury Packaging"
    ],
    "business_problems": [
      "Cold Digital Typefaces",
      "Lack of Historic Gravitas on Milestone Documents"
    ],
    "creative_methods": [
      "Gilding with Gesso",
      "Gothic & Copperplate Scripts"
    ],
    "output_types": [
      "Parchment Document",
      "High-Res Vectorized Lettering"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_art_restorer",
    "category_id": "cat_visual_arts",
    "name": "Art Conservator / Restorer",
    "slug": "art-conservator-restorer",
    "description": "Scientific diagnostic analysis, varnish removal, structural canvas relining, and pigment inpainting.",
    "capabilities": [
      "Multispectral Pigment Analysis",
      "Micro-Inpainting",
      "Structural Relining"
    ],
    "typical_deliverables": [
      "Restoration Dossier",
      "Stabilized Old Master Painting",
      "Condition Assessment"
    ],
    "typical_services": [
      "Heritage Artwork Conservation",
      "Insurance Authenticity Diagnosis"
    ],
    "industries": [
      "Museums & National Heritage",
      "Private Art Funds",
      "Insurers"
    ],
    "business_problems": [
      "Micro-Cracking & Oxidation Degradation",
      "Loss of Valuation due to Damage"
    ],
    "creative_methods": [
      "Reversible Inpainting",
      "Agar Gel Cleaning"
    ],
    "output_types": [
      "Restored Artwork",
      "Spectrometric Diagnostic Report"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_film_director",
    "category_id": "cat_audiovisual",
    "name": "Film / Creative Director",
    "slug": "film-creative-director",
    "description": "Overall visual and narrative auteur direction for cinematic feature films, brand films, and commercials.",
    "capabilities": [
      "Visual Storytelling",
      "Actor & Talent Direction",
      "Pacing & Tone Supervision"
    ],
    "typical_deliverables": [
      "Cinematic Brand Film",
      "Feature Film Master Cut",
      "Commercial Campaign"
    ],
    "typical_services": [
      "Commercial Film Directing",
      "Executive Creative Direction"
    ],
    "industries": [
      "Cinema",
      "Automotive",
      "Global Brands"
    ],
    "business_problems": [
      "Emotionless Marketing Messages",
      "Fragmented Brand Identity"
    ],
    "creative_methods": [
      "Auteur Staging",
      "Dynamic Shot Sequencing"
    ],
    "output_types": [
      "ProRes Master Video",
      "Director Vision Bible"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_screenwriter",
    "category_id": "cat_audiovisual",
    "name": "Screenwriter / Dialogue Writer",
    "slug": "screenwriter-dialogue-writer",
    "description": "Structure, narrative tension, dialogue, and character arcs for film, television, and narrative experiences.",
    "capabilities": [
      "Three-Act Narrative Structure",
      "Subtext Dialogue",
      "Character Arcs"
    ],
    "typical_deliverables": [
      "Feature Screenplay",
      "Series Pilot Bible",
      "Narrative Treatment"
    ],
    "typical_services": [
      "Screenplay Commission",
      "Dialogue Doctoring"
    ],
    "industries": [
      "Entertainment Streaming",
      "Broadcast Television",
      "Gaming"
    ],
    "business_problems": [
      "Flat Characterization",
      "Predictable Script Formulas"
    ],
    "creative_methods": [
      "Hero’s Journey",
      "Non-linear Storytelling"
    ],
    "output_types": [
      "Final Draft Screenplay (.fdx)",
      "Treatment PDF"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_cinematographer",
    "category_id": "cat_audiovisual",
    "name": "Cinematographer / Director of Photography",
    "slug": "cinematographer-dop",
    "description": "Camera lens physics, optical lighting design, anamorphic framing, and color temperature mastery.",
    "capabilities": [
      "Anamorphic Lens Selection",
      "Complex Lighting Rigging",
      "Camera Movement Design"
    ],
    "typical_deliverables": [
      "Cinematic Lookbook",
      "Lighting Scheme Plans",
      "Camera Package Blueprint"
    ],
    "typical_services": [
      "DOP Feature Production",
      "Commercial Cinematography"
    ],
    "industries": [
      "Film Studios",
      "Luxury Fashion",
      "Music Videos"
    ],
    "business_problems": [
      "Flat Digital Video Looks",
      "Inconsistent Scene Lighting"
    ],
    "creative_methods": [
      "Chiaroscuro Cinematic Lighting",
      "Steadicam Long Takes"
    ],
    "output_types": [
      "RAW Cinematic Footage",
      "Lookbook & LUT Package"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_videographer",
    "category_id": "cat_audiovisual",
    "name": "Camera Operator / Videographer",
    "slug": "camera-operator-videographer",
    "description": "Agile gimbal and handheld camera operation for high-speed field operations, sports, and documentary production.",
    "capabilities": [
      "Gimbal Operation",
      "High-Speed Tracking",
      "Field Multi-Cam Setup"
    ],
    "typical_deliverables": [
      "Live Field Coverage",
      "B-Roll Library",
      "Action Camera Capture"
    ],
    "typical_services": [
      "Field Production Videography",
      "Documentary Camera Operation"
    ],
    "industries": [
      "Sports",
      "Broadcast News",
      "Adventure Travel"
    ],
    "business_problems": [
      "Shaky Unusable Action Footage",
      "Missed Spontaneous Moments"
    ],
    "creative_methods": [
      "Dynamic Freehand Framing",
      "FPV Drone Tracking"
    ],
    "output_types": [
      "4K/8K Video Stream",
      "Synchronized Multi-Cam Bins"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_film_editor",
    "category_id": "cat_audiovisual",
    "name": "Film & Video Editor",
    "slug": "film-video-editor",
    "description": "Rhythmic pacing, visual transitions, montage construction, and narrative assembly in high-end NLEs.",
    "capabilities": [
      "Rhythmic Pacing",
      "Multi-Cam Editing",
      "Montage Theory"
    ],
    "typical_deliverables": [
      "Director Cut",
      "Assembly Cut",
      "Trailer & Social Teasers"
    ],
    "typical_services": [
      "Feature Film Editing",
      "Brand Campaign Post-Production"
    ],
    "industries": [
      "Post-Production Studios",
      "Commercial Agencies",
      "Film Studios"
    ],
    "business_problems": [
      "Lagging Scene Energy",
      "Excessive Raw Footage Disorganization"
    ],
    "creative_methods": [
      "Match Cutting",
      "J-Cut & L-Cut Audio Transitions"
    ],
    "output_types": [
      "Master Timeline XML/EDL",
      "ProRes 4444 Master"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_foley_sound_editor",
    "category_id": "cat_audiovisual",
    "name": "Foley Artist / Sound Editor",
    "slug": "foley-artist-sound-editor",
    "description": "Custom acoustic prop foley recording, footsteps, cloth movement, and detailed cinematic sound effects editing.",
    "capabilities": [
      "Custom Foley Performance",
      "Microphone Placement",
      "Sound Effects Layering"
    ],
    "typical_deliverables": [
      "Synchronized Foley Stems",
      "Cinematic SFX Library",
      "ADR Clean Tracks"
    ],
    "typical_services": [
      "Foley Stage Performance",
      "Audio Track Cleanup & Editing"
    ],
    "industries": [
      "Cinema",
      "Animation Studios",
      "Video Games"
    ],
    "business_problems": [
      "Sterile Studio Audio",
      "Lack of Organic Physicality in Sound"
    ],
    "creative_methods": [
      "Physical Material Friction",
      "Analog Foley Re-recording"
    ],
    "output_types": [
      "24-bit/96kHz WAV Foley Stems",
      "Pro Tools Session"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_sound_mixer",
    "category_id": "cat_audiovisual",
    "name": "Sound Mixer & Audio Post Engineer",
    "slug": "sound-mixer-audio-post",
    "description": "Dolby Atmos theatrical re-recording, frequency separation, spatial binaural mixing, and loudness mastering.",
    "capabilities": [
      "Dolby Atmos Spatial Mixing",
      "Dynamic Range Control",
      "LUFS Mastering Compliance"
    ],
    "typical_deliverables": [
      "Dolby Atmos Theatrical Master",
      "5.1 / 7.1 Surround Mix",
      "Stereo Broadcast Mix"
    ],
    "typical_services": [
      "Theatrical Audio Re-recording",
      "Spatial Audio Mastering"
    ],
    "industries": [
      "Cinema",
      "Streaming Platforms",
      "Virtual Reality"
    ],
    "business_problems": [
      "Inaudible Dialogue Over Loud Effects",
      "Immersive Sound Stage Distortion"
    ],
    "creative_methods": [
      "Spatial Object Panning",
      "Dynamic Multiband Ducking"
    ],
    "output_types": [
      "Dolby Atmos ADM BWF",
      "DCP Audio Package"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_production_designer",
    "category_id": "cat_audiovisual",
    "name": "Production Designer / Prop Master",
    "slug": "production-designer-prop-master",
    "description": "Sets the physical world aesthetic, architectural studio builds, hero props, and visual texture authenticity.",
    "capabilities": [
      "Set Architecture Design",
      "Hero Prop Fabrication",
      "Period Visual Research"
    ],
    "typical_deliverables": [
      "Physical Set Blueprints",
      "Hero Prop Collection",
      "Mood & Texture Boards"
    ],
    "typical_services": [
      "Feature Film Production Design",
      "Bespoke Set Fabrication"
    ],
    "industries": [
      "Film & TV Production",
      "High-End Commercials",
      "Immersive Theater"
    ],
    "business_problems": [
      "Anachronistic Props",
      "Cheap-Looking Synthetic Sets"
    ],
    "creative_methods": [
      "Material Aging & Weathering",
      "Architectural Drafting"
    ],
    "output_types": [
      "Full Scale Studio Set",
      "Engineered Hero Props"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_costume_sfx_makeup",
    "category_id": "cat_audiovisual",
    "name": "Costume Designer / SFX Makeup Artist",
    "slug": "costume-designer-sfx-makeup",
    "description": "Silicone prosthetic character sculpting, period costume tailoring, creature prosthetics, and breakdown distressing.",
    "capabilities": [
      "Prosthetic Silicone Casting",
      "Period Garment Tailoring",
      "Special Effects Aging"
    ],
    "typical_deliverables": [
      "Hero Costume Wardrobe",
      "Silicone Character Prosthetics",
      "Costume Breakdown Bible"
    ],
    "typical_services": [
      "Cinematic Costume Design",
      "Prosthetic Creature FX"
    ],
    "industries": [
      "Sci-Fi/Fantasy Cinema",
      "Opera & Ballet",
      "Theme Parks"
    ],
    "business_problems": [
      "Unconvincing Aging FX",
      "Costume Inaccuracy for Period Pieces"
    ],
    "creative_methods": [
      "Life-Casting & Sculpting",
      "Textile Dyeing & Breakdown"
    ],
    "output_types": [
      "Wearable Costumes",
      "Silicone Prosthetic Appliances"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_storyboard_artist",
    "category_id": "cat_audiovisual",
    "name": "Storyboard Artist",
    "slug": "storyboard-artist",
    "description": "Translates scripts into cinematic shot-by-shot drawings, camera angle choreography, and dynamic animatics.",
    "capabilities": [
      "Rapid Visual Sketching",
      "Camera Choreography",
      "Animatic Timing"
    ],
    "typical_deliverables": [
      "Full Sequence Storyboards",
      "Timed Story Animatic with Sound",
      "Keyframe Action Deck"
    ],
    "typical_services": [
      "Pre-Visualization Storyboarding",
      "Action Sequence Choreography"
    ],
    "industries": [
      "Animation",
      "Live-Action Blockbusters",
      "Game Cinematics"
    ],
    "business_problems": [
      "Production Shoot Budget Overruns",
      "Miscommunication on Camera Setups"
    ],
    "creative_methods": [
      "Thumbnailing",
      "Dynamic Focal Length Rendering"
    ],
    "output_types": [
      "Storyboard PDF Booklet",
      "Animatic Video File (.mp4)"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_colorist",
    "category_id": "cat_audiovisual",
    "name": "Film Colorist / Color Grader",
    "slug": "film-colorist-color-grader",
    "description": "ACES color management, film stock emulation, mood enhancement, and skin-tone correction in DaVinci Resolve.",
    "capabilities": [
      "ACES Color Pipeline",
      "Print Film Emulation",
      "Selective Isolation & Power Windows"
    ],
    "typical_deliverables": [
      "Final Color Graded Master",
      "Custom Show LUTs",
      "DCI-P3 / HDR Delivery"
    ],
    "typical_services": [
      "Feature Film Color Grading",
      "Commercial Finish & Look Development"
    ],
    "industries": [
      "Film Post-Production",
      "Commercial Advertising",
      "Fashion Video"
    ],
    "business_problems": [
      "Muddy Inconsistent Colors",
      "Digital Harshness on Modern Sensors"
    ],
    "creative_methods": [
      "Split Toning",
      "Highlight Roll-off Sculpting"
    ],
    "output_types": [
      "ProRes 4444 XQ Graded Master",
      ".cube 3D LUT Files"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_vfx_supervisor",
    "category_id": "cat_audiovisual",
    "name": "VFX Supervisor / 3D Compositor",
    "slug": "vfx-supervisor-3d-compositor",
    "description": "On-set visual effects supervision, photorealistic 3D CGI integration, deep node compositing in Nuke, and camera tracking.",
    "capabilities": [
      "On-Set HDRI & Camera Tracking",
      "Deep Nuke Compositing",
      "CGI Element Photorealism"
    ],
    "typical_deliverables": [
      "Final VFX Composited Shots",
      "On-Set VFX Data Sheet",
      "CGI Integration Breakdown"
    ],
    "typical_services": [
      "VFX Shoot Supervision",
      "High-End Film Compositing"
    ],
    "industries": [
      "Visual Effects Houses",
      "Sci-Fi Cinema",
      "Commercials"
    ],
    "business_problems": [
      "Fake-Looking Green Screen Edges",
      "Unmatched Lighting in CG Shots"
    ],
    "creative_methods": [
      "Matchmoving",
      "Volumetric Atmosphere Rendering"
    ],
    "output_types": [
      "EXR 32-bit Float Sequences",
      "Compositing Script Files (.nk)"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_showrunner",
    "category_id": "cat_audiovisual",
    "name": "Showrunner / Series Creator",
    "slug": "showrunner-series-creator",
    "description": "Multi-season narrative world building, writer room leadership, executive producing, and overall series tone stewardship.",
    "capabilities": [
      "Writers Room Leadership",
      "Multi-Season Narrative Arching",
      "Creative Executive Oversight"
    ],
    "typical_deliverables": [
      "Series Pitch Bible",
      "Season 1 Episode Outlines",
      "Showrunner Creative Guidelines"
    ],
    "typical_services": [
      "Series Creation & Showrunning",
      "Franchise IP Architecture"
    ],
    "industries": [
      "Global Streaming Platforms",
      "Television Networks",
      "IP Incubators"
    ],
    "business_problems": [
      "Season 2 Quality Degradation",
      "Disjointed Episode Arcs"
    ],
    "creative_methods": [
      "Serialized Narrative Weaving",
      "Show Tone Calibration"
    ],
    "output_types": [
      "Complete Show Bible Package",
      "Episodic Teleplays"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_music_composer",
    "category_id": "cat_music_audio",
    "name": "Music Composer / Orchestrator",
    "slug": "music-composer-orchestrator",
    "description": "Symphonic orchestra scoring, leitmotif thematic development, and cinematic soundtrack composition.",
    "capabilities": [
      "Orchestral Arrangement",
      "Leitmotif Architecture",
      "Score Conducting"
    ],
    "typical_deliverables": [
      "Full Orchestral Score & Parts",
      "Original Soundtrack Album",
      "Cinematic Cue Sheets"
    ],
    "typical_services": [
      "Film Score Composition",
      "Symphonic Commission"
    ],
    "industries": [
      "Cinema",
      "Video Games",
      "Concert Halls"
    ],
    "business_problems": [
      "Generic Stock Audio",
      "Lack of Emotional Climax in Media"
    ],
    "creative_methods": [
      "Modal Modulation",
      "Counterpoint Thematic Weaving"
    ],
    "output_types": [
      "Full Conductor Score PDF",
      "Synchronized Orchestral Stems"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_singer_songwriter",
    "category_id": "cat_music_audio",
    "name": "Singer-Songwriter / Lyricist",
    "slug": "singer-songwriter-lyricist",
    "description": "Harmonic hook construction, vocal performance, lyrical poetics, and topline vocal engineering.",
    "capabilities": [
      "Topline Melodic Writing",
      "Poetic Lyric Crafting",
      "Lead Vocal Performance"
    ],
    "typical_deliverables": [
      "Vocal Demo Tracks",
      "Complete Lyric Sheets",
      "Commercial Song Masters"
    ],
    "typical_services": [
      "Custom Songwriting Commission",
      "Topline Vocal Recording"
    ],
    "industries": [
      "Record Labels",
      "Publishing Houses",
      "Advertising"
    ],
    "business_problems": [
      "Forgettable Vocal Melodies",
      "Cliché Lyricism"
    ],
    "creative_methods": [
      "Hook Resonance",
      "Metaphorical Lyric Construction"
    ],
    "output_types": [
      "Lead Vocal WAV Stems",
      "Copyright Lyric Sheet"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_music_arranger",
    "category_id": "cat_music_audio",
    "name": "Music Arranger / Producer",
    "slug": "music-arranger-producer",
    "description": "Transforming acoustic or raw demos into polished multi-instrumental studio productions across genres.",
    "capabilities": [
      "Genre Translation",
      "Instrumentation Voicing",
      "Harmonic Re-harmonization"
    ],
    "typical_deliverables": [
      "Arranged Multi-Track Production",
      "Instrumental Master",
      "Chart Sheets for Musicians"
    ],
    "typical_services": [
      "Album Production & Arrangement",
      "Acoustic-to-Electronic Remixing"
    ],
    "industries": [
      "Music Industry",
      "Theater Musicals",
      "High-End Commercials"
    ],
    "business_problems": [
      "Thin Demos Lacking Depth",
      "Outdated Musical Texture"
    ],
    "creative_methods": [
      "Layered Instrumentation",
      "Harmonic Tension & Release"
    ],
    "output_types": [
      "Multi-Track Audio Stems",
      "Sheet Music Charts"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_beatmaker",
    "category_id": "cat_music_audio",
    "name": "Beatmaker / Music Producer",
    "slug": "beatmaker-producer",
    "description": "Percussion sound synthesis, 808 sub-bass design, sampler chops, and modern urban/electronic rhythm creation.",
    "capabilities": [
      "Sample Chop Mastery",
      "Drum Synthesis & Processing",
      "808 Bass Tuning"
    ],
    "typical_deliverables": [
      "Exclusive Beat Tape",
      "Instrumental WAV Pack",
      "Track Multi-Stems"
    ],
    "typical_services": [
      "Custom Beat Production",
      "Sonic Rhythm Branding"
    ],
    "industries": [
      "Hip-Hop & R&B Labels",
      "Commercial Jingles",
      "Video Games"
    ],
    "business_problems": [
      "Weak Drum Punch",
      "Generic Off-the-shelf Loops"
    ],
    "creative_methods": [
      "Analog Drum Machine Saturation",
      "Sidechain Compression Pumping"
    ],
    "output_types": [
      "Trackout Stems (WAV)",
      "Master Instrumental Mix"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_sound_designer",
    "category_id": "cat_music_audio",
    "name": "Sound Designer / Acoustic Architect",
    "slug": "sound-designer-acoustic-architect",
    "description": "Synthesizing futuristic sci-fi sound effects, acoustic UI feedback, sonic branding, and architectural acoustics.",
    "capabilities": [
      "Modular Synthesizer Sound Design",
      "Sonic Brand Logo Creation",
      "Room Acoustic Modeling"
    ],
    "typical_deliverables": [
      "Brand Sonic Identity Audio",
      "UI Sound System Pack",
      "Custom Sci-Fi SFX Suite"
    ],
    "typical_services": [
      "Corporate Sonic Branding",
      "Automotive Acoustic Experience Design"
    ],
    "industries": [
      "Automotive / EV",
      "Smart Devices",
      "Fintech Apps"
    ],
    "business_problems": [
      "Silent EV Pedestrian Hazard",
      "Annoying & Harsh App Notification Sounds"
    ],
    "creative_methods": [
      "Granular Synthesis",
      "Physical Modeling Synthesis"
    ],
    "output_types": [
      "Sonic Brand Audio Identity Package",
      "Spatial Sound Files"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_ar_director",
    "category_id": "cat_music_audio",
    "name": "Musical Artistic Director / A&R",
    "slug": "musical-artistic-director-ar",
    "description": "Artist talent scouting, album sonic vision curation, producer pairing, and music catalog strategic direction.",
    "capabilities": [
      "Talent Curation & Scouting",
      "Sonic Brand Alignment",
      "Catalog Strategy"
    ],
    "typical_deliverables": [
      "Album Concept Vision Deck",
      "Curated Artist Roster Strategy",
      "A&R Talent Assessment"
    ],
    "typical_services": [
      "A&R Consulting",
      "Artistic Music Direction"
    ],
    "industries": [
      "Record Labels",
      "Streaming Platforms",
      "Luxury Brands"
    ],
    "business_problems": [
      "Incoherent Album Themes",
      "Failure to Capture Emerging Cultural Sounds"
    ],
    "creative_methods": [
      "Cultural Trend Mapping",
      "Artist-Producer Pairing"
    ],
    "output_types": [
      "Executive A&R Report",
      "Strategic Music Blueprint"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_electronic_dj",
    "category_id": "cat_music_audio",
    "name": "Electronic Producer / DJ",
    "slug": "electronic-producer-dj",
    "description": "Club sound system optimization, live DJ performance sets, synthesized sound design, and festival soundscapes.",
    "capabilities": [
      "Live Traktor/CDJ Mastery",
      "Modular Synthesis",
      "Energy Arc Curation"
    ],
    "typical_deliverables": [
      "Exclusive Live DJ Set",
      "Club Extended Mixes",
      "Festival Sound Anthem"
    ],
    "typical_services": [
      "Headline DJ Performance",
      "Custom Event Soundtrack Production"
    ],
    "industries": [
      "Nightlife & Festivals",
      "Fashion Week Shows",
      "Luxury Hospitality"
    ],
    "business_problems": [
      "Lethargic Dance Floor Energy",
      "Inappropriate Event Music Selection"
    ],
    "creative_methods": [
      "Harmonic Mixing in Key",
      "Build-Up & Drop Tension"
    ],
    "output_types": [
      "High-Bitrate DJ Mix File",
      "Club Master Tracks"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_luthier",
    "category_id": "cat_music_audio",
    "name": "Luthier / Instrument Maker",
    "slug": "luthier-instrument-maker",
    "description": "Handcrafting violins, cellos, bespoke acoustic guitars, and carbon-fiber composite instruments.",
    "capabilities": [
      "Tone Wood Acoustic Selection",
      "Arching & Tap Tuning",
      "Varnish Chemistry"
    ],
    "typical_deliverables": [
      "Concert Violin / Cello",
      "Custom Acoustic Archtop Guitar",
      "Restored Master Instrument"
    ],
    "typical_services": [
      "Master Instrument Commission",
      "Historic Instrument Restoration"
    ],
    "industries": [
      "Symphony Orchestras",
      "Soloist Virtuosos",
      "Acoustic Collectors"
    ],
    "business_problems": [
      "Harsh Upper Harmonics in Instruments",
      "Structural Soundboard Warping"
    ],
    "creative_methods": [
      "Chladni Pattern Tuning",
      "Aged Italian Spruce Carving"
    ],
    "output_types": [
      "Playable Master Instrument",
      "Certificate of Provenance"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_music_supervisor",
    "category_id": "cat_music_audio",
    "name": "Music Supervisor",
    "slug": "music-supervisor",
    "description": "Licensing synchronization rights, finding ideal catalog tracks for films/TV, and managing music publishing compliance.",
    "capabilities": [
      "Sync Rights Clearance",
      "Catalog Curation",
      "Music Budget Optimization"
    ],
    "typical_deliverables": [
      "Sync License Agreements",
      "Film Soundtrack Tracklist & Cues",
      "Budget Clearance Matrix"
    ],
    "typical_services": [
      "Film & TV Music Supervision",
      "Commercial Sync Clearance"
    ],
    "industries": [
      "Film & Television",
      "Advertising Agencies",
      "Game Publishers"
    ],
    "business_problems": [
      "Copyright Infringement Lawsuits",
      "Exorbitant Unbudgeted Music Licensing Costs"
    ],
    "creative_methods": [
      "Deep Catalog Digging",
      "Direct Rights Negotiation"
    ],
    "output_types": [
      "Music Cue Sheet & Cleared Contracts",
      "Curated Soundtrack Deck"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_stage_director",
    "category_id": "cat_performing_arts",
    "name": "Stage Director / Theater Director",
    "slug": "stage-director-theater",
    "description": "Theatrical blocking, spatial actor choreography, dramaturgical interpretation, and premiere stage direction.",
    "capabilities": [
      "Actor Blocking & Coaching",
      "Theatrical Interpretation",
      "Pacing & Stage Dynamics"
    ],
    "typical_deliverables": [
      "Theatrical Stage Production",
      "Director Prompt Book",
      "Rehearsal Schedule & Notes"
    ],
    "typical_services": [
      "Mainstage Theater Directing",
      "Opera Staging"
    ],
    "industries": [
      "National Theaters",
      "Opera Houses",
      "Broadway/West End"
    ],
    "business_problems": [
      "Static Stage Acting",
      "Obscure Narrative Clarity on Stage"
    ],
    "creative_methods": [
      "Physical Theater",
      "Table Work Text Deconstruction"
    ],
    "output_types": [
      "Live Stage Production",
      "Prompt Script with Blocking"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_choreographer",
    "category_id": "cat_performing_arts",
    "name": "Choreographer / Movement Director",
    "slug": "choreographer-movement-director",
    "description": "Contemporary dance choreography, classical ballet arrangements, music video movement direction, and fashion runway pacing.",
    "capabilities": [
      "Dance Composition",
      "Spatial Group Geometry",
      "Movement Notation (Laban)"
    ],
    "typical_deliverables": [
      "Full Ballet / Dance Piece",
      "Fashion Runway Movement System",
      "Music Video Choreography"
    ],
    "typical_services": [
      "Ballet Choreography",
      "Runway Show Movement Direction"
    ],
    "industries": [
      "Ballet Companies",
      "Fashion Houses",
      "Music Tours"
    ],
    "business_problems": [
      "Clumsy Runway Models",
      "Repetitive Dance Formations"
    ],
    "creative_methods": [
      "Improvisation Scoring",
      "Laban Movement Analysis"
    ],
    "output_types": [
      "Live Choreographic Performance",
      "Dance Notation Score"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_dramaturg",
    "category_id": "cat_performing_arts",
    "name": "Dramaturg / Script Consultant",
    "slug": "dramaturg-script-consultant",
    "description": "Historical context research, script analysis, structural dramaturgy, and audience program note curation.",
    "capabilities": [
      "Historical & Cultural Context Analysis",
      "Thematic Structural Editing",
      "Program Note Writing"
    ],
    "typical_deliverables": [
      "Dramaturgical Research Dossier",
      "Script Critique & Notes",
      "Audience Companion Essay"
    ],
    "typical_services": [
      "Dramaturgy Consultation",
      "New Play Development"
    ],
    "industries": [
      "Theater Companies",
      "Playwright Festivals",
      "Opera Houses"
    ],
    "business_problems": [
      "Historical Inaccuracies in Script",
      "Thematic Inconsistencies"
    ],
    "creative_methods": [
      "Archival Text Cross-Referencing",
      "Structural Story Deconstruction"
    ],
    "output_types": [
      "Dramaturgy Dossier (PDF)",
      "Annotated Script"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_scenographer",
    "category_id": "cat_performing_arts",
    "name": "Scenographer / Stage Designer",
    "slug": "scenographer-stage-designer",
    "description": "Scale stage models, automated revolving stage mechanics, modular backdrops, and immersive environmental staging.",
    "capabilities": [
      "Stage Scale Modeling",
      "Mechanized Stage Engineering",
      "Spatial Perspective Design"
    ],
    "typical_deliverables": [
      "1:25 Scale Stage Model Box",
      "Architectural Stage Plans",
      "Material Specifications"
    ],
    "typical_services": [
      "Opera & Theater Scenography",
      "Concert Arena Stage Design"
    ],
    "industries": [
      "Opera & Theater",
      "Live Arena Tours",
      "Major Award Ceremonies"
    ],
    "business_problems": [
      "Long Awkward Scene Transitions",
      "Obstructed Sightlines for Audience"
    ],
    "creative_methods": [
      "Forced Perspective",
      "Transformative Kinetic Sets"
    ],
    "output_types": [
      "Physical Model Box",
      "AutoCAD/Vectorworks Stage Drawings"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_lighting_designer",
    "category_id": "cat_performing_arts",
    "name": "Lighting Designer",
    "slug": "lighting-designer-stage",
    "description": "Theatrical DMX cue programming, automated moving light fixtures, color temperature sculpting, and live concert laser design.",
    "capabilities": [
      "DMX/Art-Net Console Programming",
      "Color Palette Emotive Sculpting",
      "Light Plot Drafting"
    ],
    "typical_deliverables": [
      "Complete Theatrical Light Plot",
      "GrandMA Showfile & Cues",
      "Visual Lighting Simulation (Wysiwyg)"
    ],
    "typical_services": [
      "Live Show Lighting Design",
      "Architectural Lighting Performance"
    ],
    "industries": [
      "Stadium Concerts",
      "Theaters",
      "Architectural Illumination"
    ],
    "business_problems": [
      "Over-Illuminated Muddy Stages",
      "Blind Spots on Performers"
    ],
    "creative_methods": [
      "Gobo Texture Projecting",
      "Side Lighting for Dance Definition"
    ],
    "output_types": [
      "GrandMA3 Showfile",
      "Vectorworks Lighting Plot (PDF)"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_actor_performer",
    "category_id": "cat_performing_arts",
    "name": "Actor / Dancer / Stage Performer",
    "slug": "actor-dancer-stage-performer",
    "description": "Method acting, vocal projection, emotional depth, classical ballet technique, and live stage presence.",
    "capabilities": [
      "Vocal Resonance & Projection",
      "Method & Classical Acting",
      "Physical Stamina & Flexibility"
    ],
    "typical_deliverables": [
      "Live Mainstage Performance",
      "Audition Monologue Reel",
      "Character Portrayal"
    ],
    "typical_services": [
      "Lead Theatrical Role",
      "Principal Dance Soloist"
    ],
    "industries": [
      "Theater & Opera",
      "Cinema",
      "High-End Galas"
    ],
    "business_problems": [
      "Stiff Unconvincing Portrayals",
      "Inaudible Vocal Delivery in Large Auditoriums"
    ],
    "creative_methods": [
      "Stanislavski System",
      "Alexander Technique"
    ],
    "output_types": [
      "Live Theatrical Execution",
      "Acting Performance Reel"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_circus_puppeteer",
    "category_id": "cat_performing_arts",
    "name": "Circus Artist / Puppeteer",
    "slug": "circus-artist-puppeteer",
    "description": "Aerial silk acrobatics, giant puppet animatronics, contemporary circus arts, and marionette mastery.",
    "capabilities": [
      "Aerial Rigging Safety & Form",
      "Puppet Breath & Eye Mechanics",
      "Acrobatic Equilibrium"
    ],
    "typical_deliverables": [
      "Aerial Circus Act",
      "Animatronic Creature Performance",
      "Marionette Stage Piece"
    ],
    "typical_services": [
      "Contemporary Circus Commission",
      "Specialized Puppetry Performance"
    ],
    "industries": [
      "Circus Arts (Cirque du Soleil style)",
      "Theme Parks",
      "Theatrical Spectacles"
    ],
    "business_problems": [
      "Static Stage Props Lacking Life",
      "Cliché Circus Acts Without Narrative"
    ],
    "creative_methods": [
      "Bunraku Puppetry",
      "Aerial Dynamic Straps"
    ],
    "output_types": [
      "Live Performance Act",
      "Custom Engineered Puppet Assembly"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_illusionist_magic",
    "category_id": "cat_performing_arts",
    "name": "Illusionist / Magic Designer",
    "slug": "illusionist-magic-designer",
    "description": "Grand illusion stage engineering, optical misdirection, mentalism routines, and secret magic mechanism drafting.",
    "capabilities": [
      "Mechanical Illusion Design",
      "Psychological Misdirection",
      "Sleight of Hand"
    ],
    "typical_deliverables": [
      "Grand Stage Illusion Blueprint",
      "Turnkey Magic Illusion Apparatus",
      "Theatrical Illusion Sequence"
    ],
    "typical_services": [
      "Theatrical Magic Consulting",
      "Headline Illusionist Show"
    ],
    "industries": [
      "Las Vegas Spectaculars",
      "Broadway Musicals",
      "Corporate Keynotes"
    ],
    "business_problems": [
      "Predictable Theatrical Effects",
      "Unconvincing Supernatural Staging"
    ],
    "creative_methods": [
      "Pepper’s Ghost Modernization",
      "Black Art Illusion Mechanics"
    ],
    "output_types": [
      "Engineered Illusion Mechanism",
      "Secret Instruction Blueprint"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_novelist_author",
    "category_id": "cat_publishing",
    "name": "Novelist / Fiction Author",
    "slug": "novelist-fiction-author",
    "description": "Literary fiction novels, world-building lore, character psychological depth, and published literary manuscripts.",
    "capabilities": [
      "Prose Style Mastery",
      "Complex Narrative Arching",
      "Deep Character Psychology"
    ],
    "typical_deliverables": [
      "Complete Novel Manuscript",
      "Literary Anthology Story",
      "Author Reading & Keynote"
    ],
    "typical_services": [
      "Novel Writing Commission",
      "Literary Ghostwriting"
    ],
    "industries": [
      "Book Publishing",
      "Literary Agencies",
      "Media Adaptations"
    ],
    "business_problems": [
      "Derivative Plot Tropes",
      "Weak Literary Voice"
    ],
    "creative_methods": [
      "Stream of Consciousness",
      "Polyphonic Storytelling"
    ],
    "output_types": [
      "Complete Book Manuscript (DOCX/PDF)",
      "Author Synopsis"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_poet_lyricist",
    "category_id": "cat_publishing",
    "name": "Poet / Lyricist",
    "slug": "poet-lyricist",
    "description": "Metrical poetry, free verse, commemorative anthems, spoken word performances, and philosophical lyricism.",
    "capabilities": [
      "Metrical Prosody",
      "Symbolic Metaphor Imagery",
      "Spoken Word Performance"
    ],
    "typical_deliverables": [
      "Poetry Collection Manuscript",
      "Commemorative Poem Anthem",
      "Spoken Word Audio Recording"
    ],
    "typical_services": [
      "Bespoke Commemorative Poetry",
      "Poetry Chapbook Commission"
    ],
    "industries": [
      "Literary Journals",
      "State Commemorations",
      "Art Publishing"
    ],
    "business_problems": [
      "Cold Technical Jargon in Brand Milestones",
      "Lack of Soulful Cadence"
    ],
    "creative_methods": [
      "Alexandrine & Iambic Form",
      "Assonance & Consonance Sonic Weaving"
    ],
    "output_types": [
      "Bound Chapbook Manuscript",
      "Audio Spoken Master"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_literary_translator",
    "category_id": "cat_publishing",
    "name": "Literary Translator",
    "slug": "literary-translator",
    "description": "High-level literary translation preserving authorial voice, rhythm, cultural subtext, and wordplay across languages.",
    "capabilities": [
      "Idiomatic Nuance Translation",
      "Authorial Tone Preservation",
      "Cultural Localization"
    ],
    "typical_deliverables": [
      "Translated Literary Book Manuscript",
      "Translator Preface & Critical Notes",
      "Comparative Bilingual Editions"
    ],
    "typical_services": [
      "Literary Translation Commission",
      "Academic Translation"
    ],
    "industries": [
      "International Publishers",
      "Diplomatic Cultural Institutes",
      "Academia"
    ],
    "business_problems": [
      "Wooden Literal Machine Translations",
      "Lost Humor & Wordplay in International Markets"
    ],
    "creative_methods": [
      "Dynamic Equivalence",
      "Source-Culture Deep Immersion"
    ],
    "output_types": [
      "Translated Text Manuscript",
      "Glossary of Cultural Terms"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_editorial_director",
    "category_id": "cat_publishing",
    "name": "Editorial Director / Commissioning Editor",
    "slug": "editorial-director-publishing",
    "description": "Curating publishing catalog collections, manuscript acquisition, line editing, and developmental manuscript doctoring.",
    "capabilities": [
      "Developmental Editing",
      "Catalog Curation Strategy",
      "Line & Structural Editing"
    ],
    "typical_deliverables": [
      "Annual Publishing Catalog Plan",
      "Developmental Edit Letter",
      "Contract Acquisition Dossier"
    ],
    "typical_services": [
      "Editorial Publishing Direction",
      "Book Developmental Editing"
    ],
    "industries": [
      "Publishing Houses",
      "Academic Presses",
      "Corporate Book Imprints"
    ],
    "business_problems": [
      "Bloated Unfocused Manuscripts",
      "Uncommercial Publishing Lists"
    ],
    "creative_methods": [
      "Structural Manuscript Mapping",
      "Pacing Calibration"
    ],
    "output_types": [
      "Edited Final Manuscript",
      "Catalog Portfolio Strategy"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_comics_editor",
    "category_id": "cat_publishing",
    "name": "Comics / Graphic Novel Editor",
    "slug": "comics-graphic-novel-editor",
    "description": "Managing comic book creative teams (writer, penciler, inker, colorist, letterer), continuity, and page turn pacing.",
    "capabilities": [
      "Visual Continuity Management",
      "Creative Team Orchestration",
      "Page-Turn Cliffhanger Structuring"
    ],
    "typical_deliverables": [
      "Graphic Novel Series Blueprint",
      "Script-to-Art Approval Pipeline",
      "Final Print-Ready Graphic Album"
    ],
    "typical_services": [
      "Graphic Novel Editorial Management",
      "Comics IP Development"
    ],
    "industries": [
      "Comics Publishers (Franco-Belge, Manga, US)",
      "Animation Studios",
      "Video Game Franchises"
    ],
    "business_problems": [
      "Inconsistent Art Between Chapters",
      "Missed Deadlines Across Fragmented Artists"
    ],
    "creative_methods": [
      "Thumbnail Review Gates",
      "Cross-Disciplinary Team Coordination"
    ],
    "output_types": [
      "Print-Ready Graphic Novel File (PDF/TIFF)",
      "Continuity Bible"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_book_cover_designer",
    "category_id": "cat_publishing",
    "name": "Book Cover & Jacket Designer",
    "slug": "book-cover-jacket-designer",
    "description": "Striking typography pairing, embossing foil stamp layouts, jacket wrap mechanics, and bookstore thumbnail visibility.",
    "capabilities": [
      "Book Jacket Layout & Spine Calculation",
      "Specialty Finishes (Foil, Spot UV, Emboss)",
      "High-Impact Typography"
    ],
    "typical_deliverables": [
      "Hardcover Dust Jacket Mechanicals",
      "Paperback Cover Suite",
      "Audiobook & E-Book Digital Covers"
    ],
    "typical_services": [
      "Bespoke Book Cover Design",
      "Complete Series Identity Packaging"
    ],
    "industries": [
      "Trade Publishing",
      "Boutique Art Presses",
      "Author Self-Publishing"
    ],
    "business_problems": [
      "Low Bookstore Display Pickup Rate",
      "Illegible Titles at Amazon Thumbnail Scale"
    ],
    "creative_methods": [
      "Minimalist Conceptual Symbolism",
      "Custom Lettering Integration"
    ],
    "output_types": [
      "Print-Ready Dust Jacket (PDF/X)",
      "Digital Cover Pack"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_editorial_illustrator",
    "category_id": "cat_graphic_illustration",
    "name": "Illustrator (Editorial, Media, Publishing)",
    "slug": "editorial-media-illustrator",
    "description": "Conceptual editorial metaphors for magazine covers, New Yorker style line art, and socio-economic visual commentary.",
    "capabilities": [
      "Conceptual Visual Metaphor",
      "Fast Editorial Turnaround",
      "Style Consistency"
    ],
    "typical_deliverables": [
      "Magazine Cover Illustration",
      "Full-Page Op-Ed Art",
      "Spot Illustration Set"
    ],
    "typical_services": [
      "Editorial Illustration Commission",
      "Annual Report Art Curation"
    ],
    "industries": [
      "Global Magazines & Newspapers",
      "Think Tanks",
      "Publishing"
    ],
    "business_problems": [
      "Boring Stock Photography",
      "Complex Abstract Economic Concepts Hard to Explain"
    ],
    "creative_methods": [
      "Surreal Metaphor Pairing",
      "Limited Expressive Color Palettes"
    ],
    "output_types": [
      "High-Resolution Vector / CMYK TIFF",
      "Spot Art Suite"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_comic_manga_artist",
    "category_id": "cat_graphic_illustration",
    "name": "Comic Artist / Manga Creator",
    "slug": "comic-manga-creator",
    "description": "Dynamic panel sequencing, dynamic ink line hatching, black-and-white screentones, and graphic novel storytelling.",
    "capabilities": [
      "Dynamic Panel Composition",
      "Inking & Brush Line Weights",
      "Expressive Anatomical Posing"
    ],
    "typical_deliverables": [
      "Completed Graphic Album Pages",
      "Manga Chapter Inked Boards",
      "Character Turnaround Sheets"
    ],
    "typical_services": [
      "Manga Chapter Production",
      "Graphic Album Illustration"
    ],
    "industries": [
      "Manga & Comics Publishing",
      "Animation Pre-production",
      "Gaming IP"
    ],
    "business_problems": [
      "Stiff Anatomical Poses",
      "Confusing Visual Reading Flow across Panels"
    ],
    "creative_methods": [
      "G-Pen Inking",
      "Speedline Kinesis Techniques"
    ],
    "output_types": [
      "B4 Inked Manga Boards",
      "High-Res Digital Page Tiffs"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_comic_colorist_letterer",
    "category_id": "cat_graphic_illustration",
    "name": "Comic Colorist & Letterer",
    "slug": "comic-colorist-letterer",
    "description": "Dramatic narrative lighting, color rendering, expressive speech balloon placement, and custom sound effect soundwords (SFX).",
    "capabilities": [
      "Atmospheric Comic Coloring",
      "Balloon Tail Geometry",
      "Custom Comic SFX Typography"
    ],
    "typical_deliverables": [
      "Color Master Comic Pages",
      "Fully Lettered Print Book Files",
      "Custom SFX Vector Pack"
    ],
    "typical_services": [
      "Comic Book Coloring",
      "Professional Comic Lettering"
    ],
    "industries": [
      "Comics & Manga Publishers",
      "Webtoon Platforms",
      "Advertising"
    ],
    "business_problems": [
      "Color Palette Clashing with Inks",
      "Dialogue Balloons Blocking Key Character Expressions"
    ],
    "creative_methods": [
      "Color Scripting for Emotional Beat",
      "Dynamic Sound Effect Hand-Lettering"
    ],
    "output_types": [
      "Print-Ready Layered CMYK Files",
      "Lettering Overlay Files"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_graphic_designer",
    "category_id": "cat_graphic_illustration",
    "name": "Graphic Designer / Visual Designer",
    "slug": "graphic-visual-designer",
    "description": "Grid systems, print production mechanics, editorial brochure layouts, poster design, and identity design systems.",
    "capabilities": [
      "Swiss Grid Alignment",
      "CMYK Pre-Press Preparation",
      "Visual Hierarchy Hierarchy"
    ],
    "typical_deliverables": [
      "Brand Style Guidelines Manual",
      "Editorial Annual Report Design",
      "Event Poster Series"
    ],
    "typical_services": [
      "Corporate Visual Design",
      "Print Collateral Art Direction"
    ],
    "industries": [
      "Design Agencies",
      "Cultural Institutions",
      "Corporations"
    ],
    "business_problems": [
      "Cluttered Unreadable Layouts",
      "Print Color Mismatches due to Bad Color Profiles"
    ],
    "creative_methods": [
      "Bauhaus & Swiss Typographic Principles",
      "Negative Space Optimization"
    ],
    "output_types": [
      "InDesign Master Files",
      "Vector Brand Assets (SVG/EPS)"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_concept_artist",
    "category_id": "cat_graphic_illustration",
    "name": "Concept Artist / Visual Development",
    "slug": "concept-artist-visdev",
    "description": "Sci-fi hard surface vehicles, fantasy environments, alien creature silhouettes, and visual development blue-sky art.",
    "capabilities": [
      "Silhouette & Thumb Concepting",
      "Photobashing & Digital Painting",
      "Hard Surface & Organic Design"
    ],
    "typical_deliverables": [
      "Production Keyframes",
      "Character Visual Development Sheets",
      "Prop & Vehicle Orthographic Blueprints"
    ],
    "typical_services": [
      "Film Pre-Visualization Art",
      "Video Game Concept Art"
    ],
    "industries": [
      "AAA Game Studios",
      "Hollywood Blockbusters",
      "Animation"
    ],
    "business_problems": [
      "Generic Sci-Fi Tropes",
      "3D Modelers Lacking Clear Orthographic Views"
    ],
    "creative_methods": [
      "Thumbnail Iteration",
      "Lighting Value Studies"
    ],
    "output_types": [
      "Layered Concept PSD Files",
      "Orthographic Turnarounds (PDF)"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_matte_painter",
    "category_id": "cat_graphic_illustration",
    "name": "Matte Painter / Environment Artist",
    "slug": "matte-painter-environment",
    "description": "Photorealistic background set extensions, fantasy celestial skylines, 2.5D camera projection setups in Maya/Nuke.",
    "capabilities": [
      "Photorealistic Environment Painting",
      "2.5D Camera Projection",
      "Perspective & Atmospheric Haze Matching"
    ],
    "typical_deliverables": [
      "Set Extension Matte Paintings",
      "360 Skydome Panoramas",
      "Camera Projected Nuke Scenes"
    ],
    "typical_services": [
      "Feature Film Matte Painting",
      "Virtual Production Unreal Backgrounds"
    ],
    "industries": [
      "VFX Studios",
      "Virtual Production Volumes (LED Wall)",
      "Film Studios"
    ],
    "business_problems": [
      "Fake-Looking Backdrop Horizons",
      "Expensive On-Location Filming Budgets"
    ],
    "creative_methods": [
      "Aerial Perspective Tinting",
      "Multiplane Depth Layering"
    ],
    "output_types": [
      "16K EXR Environment Master",
      "Projected Nuke Comp File"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_typeface_designer",
    "category_id": "cat_graphic_illustration",
    "name": "Typeface Designer / Typographer",
    "slug": "typeface-designer-typographer",
    "description": "Drawing custom vector font families, OpenType contextual alternates, kerning tables, and variable font weight axes.",
    "capabilities": [
      "Bezier Curve Precision Drafting",
      "Variable Font Axes (Weight, Width, Slant)",
      "OpenType Feature Scripting"
    ],
    "typical_deliverables": [
      "Complete Font Family (OTF/TTF/WOFF2)",
      "Type Specimen Book",
      "Custom Corporate Typeface"
    ],
    "typical_services": [
      "Bespoke Corporate Typeface Design",
      "Display Font Family Release"
    ],
    "industries": [
      "Global Tech Enterprises",
      "Luxury Fashion Houses",
      "Type Foundries"
    ],
    "business_problems": [
      "Millions in Yearly Third-Party Font License Fees",
      "Generic Typography Across Global Apps"
    ],
    "creative_methods": [
      "Optical Size Calibration",
      "Harmonic Counter-space Carving"
    ],
    "output_types": [
      "Variable Font Files (.woff2/.ttf)",
      "Type Specimen Brochure (PDF)"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_fashion_designer",
    "category_id": "cat_fashion_textile",
    "name": "Fashion / Apparel Designer",
    "slug": "fashion-apparel-designer",
    "description": "Runway haute couture silhouettes, seasonal capsule collection design, technical moodboards, and garment fabrication.",
    "capabilities": [
      "Silhouette Draping",
      "Seasonal Collection Arching",
      "Tech Pack Generation"
    ],
    "typical_deliverables": [
      "Runway Collection Line Sheet",
      "Garment Tech Packs & Specs",
      "Physical Prototype Garments"
    ],
    "typical_services": [
      "Capsule Collection Design",
      "Creative Direction for Fashion Brand"
    ],
    "industries": [
      "Luxury Fashion Houses",
      "Ready-to-Wear Brands",
      "Athleisure Innovators"
    ],
    "business_problems": [
      "Fast-Fashion Imitation Risk",
      "Poor Fit Across International Size Grades"
    ],
    "creative_methods": [
      "3D CLO3D Virtual Fitting",
      "Moodboard Color Palette Extraction"
    ],
    "output_types": [
      "Complete Collection Tech Pack",
      "Sample Prototypes"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_pattern_maker",
    "category_id": "cat_fashion_textile",
    "name": "Pattern Maker / Technical Modeler",
    "slug": "pattern-maker-modeler",
    "description": "Flat pattern drafting, 3D digital garment simulation in CLO3D, grading sizes, and sewing construction blueprints.",
    "capabilities": [
      "Flat Pattern Geometry",
      "Size Grading Calculation",
      "3D CLO3D / Browzwear Simulation"
    ],
    "typical_deliverables": [
      "Production DXF Pattern Files",
      "Size Grading Tables",
      "Sewing Assembly Step Sheets"
    ],
    "typical_services": [
      "Haute Couture Pattern Drafting",
      "Mass-Production Pattern Grading"
    ],
    "industries": [
      "Ateliers",
      "Apparel Manufacturers",
      "Performance Outerwear"
    ],
    "business_problems": [
      "Garment Fabric Bunching at Shoulders",
      "Excessive Fabric Wastage in Cut Layouts"
    ],
    "creative_methods": [
      "Zero-Waste Pattern Cutting",
      "Toile Draping"
    ],
    "output_types": [
      "CAD Pattern Files (DXF/RUL)",
      "Muslin Toile Sample"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_haute_couture_tailor",
    "category_id": "cat_fashion_textile",
    "name": "Haute Couture Tailor / Couturier",
    "slug": "haute-couture-tailor",
    "description": "Bespoke Savile Row bespoke suits, hand-stitched horsehair canvas chest pieces, silk linings, and hand-finished buttonholes.",
    "capabilities": [
      "Hand-Padded Chest Canvas",
      "Hand Milanese Buttonholes",
      "Bespoke Body Fitting"
    ],
    "typical_deliverables": [
      "Bespoke 3-Piece Suit",
      "Haute Couture Evening Gown",
      "Handmade Coat"
    ],
    "typical_services": [
      "Bespoke Tailoring Commission",
      "Couture Alterations & Fitting"
    ],
    "industries": [
      "Bespoke Tailoring Houses",
      "Red Carpet Celebrity Styling",
      "Diplomatic Wardrobe"
    ],
    "business_problems": [
      "Boxy Off-The-Rack Suit Fit",
      "Frayed Machine Buttonholes on Luxury Garments"
    ],
    "creative_methods": [
      "Iron Shaping Wool Fibers",
      "Pad Stitching by Hand"
    ],
    "output_types": [
      "Handmade Garment Masterpiece",
      "Client Personal Wooden Sloper"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_textile_innovator",
    "category_id": "cat_fashion_textile",
    "name": "Textile Designer / Materials Innovator",
    "slug": "textile-designer-innovator",
    "description": "Jacquard weaving loom programming, mycelium leather synthesis, biomaterial smart fabrics, and optical weave design.",
    "capabilities": [
      "Jacquard Loom Programming",
      "Biomaterial Fiber Synthesis",
      "Sustainable Dye Chemistry"
    ],
    "typical_deliverables": [
      "Jacquard Fabric Swatches",
      "Bio-Synthetic Material Yardage",
      "Print Pattern Repeat Tiles"
    ],
    "typical_services": [
      "Bespoke Textile Weaving",
      "Sustainable Material R&D"
    ],
    "industries": [
      "Haute Couture",
      "Automotive Interiors",
      "Sustainable Tech"
    ],
    "business_problems": [
      "Petrochemical Synthetic Reliance",
      "Fabric Color Fading under UV Exposure"
    ],
    "creative_methods": [
      "Mycelium Growth Matrix",
      "Double-Cloth Weave Construction"
    ],
    "output_types": [
      "Woven Fabric Bolts",
      "Material Spec Sheets"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_leathergoods_designer",
    "category_id": "cat_fashion_textile",
    "name": "Accessory & Leathergoods Designer",
    "slug": "accessory-leathergoods-designer",
    "description": "Handbag architectural patterns, saddle-stitch edge painting, bespoke metal hardware locks, and footwear design.",
    "capabilities": [
      "Leather Maroquinerie Drafting",
      "Custom Metal Hardware Casting",
      "Saddle Stitch & Edge Kera"
    ],
    "typical_deliverables": [
      "Iconic Handbag Prototype",
      "Hardware Lock Blueprints",
      "Leathergoods Tech Packs"
    ],
    "typical_services": [
      "Luxury Handbag Line Design",
      "Footwear Collection Design"
    ],
    "industries": [
      "Luxury Goods (Hermès/LVMH tier)",
      "Boutique Leather Brands",
      "Footwear"
    ],
    "business_problems": [
      "Cracking Edge Paint on Handles",
      "Weak Clasp Hardware Failure"
    ],
    "creative_methods": [
      "Traditional Saddle Stitching",
      "Reinforced Box Construction"
    ],
    "output_types": [
      "Leather Handbag Sample",
      "3D Metal Hardware CAD Files"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_milliner",
    "category_id": "cat_fashion_textile",
    "name": "Milliner / Headwear Designer",
    "slug": "milliner-headwear-designer",
    "description": "Wooden block hat steaming, sinamay sculptural headpieces, bespoke fedoras, and royal ascot fascinators.",
    "capabilities": [
      "Wood Block Steaming",
      "Sinamay & Feathers Sculpting",
      "Millinery Wire Framing"
    ],
    "typical_deliverables": [
      "Haute Couture Royal Fascinator",
      "Bespoke Beaver Felt Fedora",
      "Theatrical Headpiece"
    ],
    "typical_services": [
      "Bespoke Millinery Commission",
      "Runway Headwear Design"
    ],
    "industries": [
      "Royal Protocol & Events",
      "Haute Couture",
      "Costume & Film"
    ],
    "business_problems": [
      "Crushed Fragile Hats in Transport",
      "Unstable Headband Balance on Wearer"
    ],
    "creative_methods": [
      "French Flower Making Tools",
      "Hand-Blocked Felt Shaping"
    ],
    "output_types": [
      "Handmade Headpiece in Hatbox",
      "Hat Block Molds"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_embroiderer_feather",
    "category_id": "cat_fashion_textile",
    "name": "Master Embroiderer / Feather Artist",
    "slug": "master-embroiderer-feather-artist",
    "description": "Lunéville hook embroidery with seed beads, gold bullion wire threading, plumassier feather art, and haute couture embellishment.",
    "capabilities": [
      "Lunéville Hook Beading",
      "Goldwork Bullion Stitching",
      "Plumasserie Feather Assembly"
    ],
    "typical_deliverables": [
      "Embroidered Couture Panel",
      "Feathered Cape Masterpiece",
      "Gold Bullion Military Crest"
    ],
    "typical_services": [
      "Haute Couture Embellishment",
      "Heritage Ceremonial Regalia"
    ],
    "industries": [
      "Parisian Haute Couture Houses",
      "State Ceremonial Uniforms",
      "Opera"
    ],
    "business_problems": [
      "Loose Beads Falling off Garments",
      "Synthetic Feathers Lacking Luster"
    ],
    "creative_methods": [
      "Tambour Lunéville Technique",
      "Feather Curving & Shaving"
    ],
    "output_types": [
      "Hand-Embroidered Fabric Piece",
      "Embellishment Pattern Pounce"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_trend_forecaster",
    "category_id": "cat_fashion_textile",
    "name": "Trend Forecaster / Cultural Strategist",
    "slug": "trend-forecaster-strategist",
    "description": "Socio-cultural trend analysis, macro consumer shifts, 24-month color palette forecasts, and creative innovation books.",
    "capabilities": [
      "Macro Socio-Cultural Analysis",
      "Color Trend Palette Formulation",
      "Consumer Semiotics Mapping"
    ],
    "typical_deliverables": [
      "Seasonal Trend Forecast Trendbook",
      "Material & Mood Inspiration Deck",
      "Executive Strategy Briefing"
    ],
    "typical_services": [
      "Biannual Trend Consulting",
      "Creative Direction Strategy"
    ],
    "industries": [
      "Global Fashion Conglomerates",
      "Automotive CMF Departments",
      "Consumer Goods"
    ],
    "business_problems": [
      "Launching Products 2 Years Behind Market Appetite",
      "Misreading Youth Subcultures"
    ],
    "creative_methods": [
      "Semiotic Cultural Deconstruction",
      "Cross-Industry Signal Scouting"
    ],
    "output_types": [
      "Bound Master Trend Book (PDF)",
      "Physical Color Swatch Deck"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_game_designer",
    "category_id": "cat_videogames_digital",
    "name": "Game Designer / Systems Architect",
    "slug": "game-designer-systems-architect",
    "description": "Core game loop mechanics, economy balancing formulas, combat physics math, and Game Design Documents (GDD).",
    "capabilities": [
      "Core Loop Architecture",
      "Economic Balance Formulas",
      "Player Progression Curves"
    ],
    "typical_deliverables": [
      "Comprehensive Game Design Document (GDD)",
      "Economy Balance Spreadsheets",
      "Interactive Mechanic Prototypes"
    ],
    "typical_services": [
      "Lead Game Design",
      "Monetization & Systems Balancing"
    ],
    "industries": [
      "AAA Game Studios",
      "Mobile Gaming",
      "Indie Studios"
    ],
    "business_problems": [
      "Player Churn at Level 10",
      "Runaway In-Game Hyperinflation"
    ],
    "creative_methods": [
      "State-Machine Logic Design",
      "Rapid Paper Prototyping"
    ],
    "output_types": [
      "Living GDD Document (Notion/PDF)",
      "Machinations Economy Diagram"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_level_designer",
    "category_id": "cat_videogames_digital",
    "name": "Level Designer / Spatial Layout Artist",
    "slug": "level-designer-spatial",
    "description": "3D greyboxing in Unreal Engine 5, player pacing, sightline optimization, environmental guidance, and encounter setups.",
    "capabilities": [
      "Unreal Engine Greyboxing",
      "Sightline & Guidance Architecture",
      "Combat Encounter Pacing"
    ],
    "typical_deliverables": [
      "Playable Greybox Level Blockout",
      "Level Flow & Pacing Heatmaps",
      "Encounter Spawn Logic"
    ],
    "typical_services": [
      "Level Design Production",
      "Multiplayer Arena Layout Optimization"
    ],
    "industries": [
      "Game Studios",
      "VR Spatial Experience Studios",
      "Architectural Simulators"
    ],
    "business_problems": [
      "Players Getting Lost in Mazelike Levels",
      "Unbalanced Multiplayer Chokepoints"
    ],
    "creative_methods": [
      "Weenie (Visual Anchor) Landmark Design",
      "Leading Lines Lighting Guidance"
    ],
    "output_types": [
      "Unreal Engine 5 Level Map (.umap)",
      "2D Top-Down Level Flowchart"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_game_writer",
    "category_id": "cat_videogames_digital",
    "name": "Narrative Designer / Game Writer",
    "slug": "narrative-designer-game-writer",
    "description": "Branching dialogue trees in Twine/Ink, environmental storytelling lore entries, NPC personality bibles, and cutscene scripts.",
    "capabilities": [
      "Branching Narrative Logic",
      "In-Game Dialogue Scripting",
      "Environmental Lore Architecture"
    ],
    "typical_deliverables": [
      "Node-Based Dialogue Tree Scripts",
      "World Lore Encyclopedia",
      "Voice-Over (VO) Recording Scripts"
    ],
    "typical_services": [
      "Lead Narrative Design",
      "Branching Dialogue Writing"
    ],
    "industries": [
      "RPG Games",
      "Interactive Storytelling",
      "Metaverse Worlds"
    ],
    "business_problems": [
      "Repetitive NPC Barks",
      "Player Choices Feeling Meaningless"
    ],
    "creative_methods": [
      "Illusion of Choice Branching",
      "Environmental Micro-Narratives"
    ],
    "output_types": [
      "Twine / Articy:Draft Project File",
      "Voice Actor Script Package"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_3d_character_artist",
    "category_id": "cat_videogames_digital",
    "name": "3D Character & Environment Artist",
    "slug": "3d-character-environment-artist",
    "description": "High-poly ZBrush digital sculpting, topology quad retopology, PBR texturing in Substance 3D Painter, and Nanite engine optimization.",
    "capabilities": [
      "ZBrush Digital Sculpting",
      "PBR Substance Texturing",
      "Clean Quad Retopology"
    ],
    "typical_deliverables": [
      "Game-Ready 3D Character Model",
      "Photorealistic Environment Prop Kit",
      "4K PBR Texture Maps"
    ],
    "typical_services": [
      "3D Character Asset Creation",
      "AAA Environment Modular Kits"
    ],
    "industries": [
      "Game Studios",
      "VFX & Cinema",
      "Digital Twin Simulation"
    ],
    "business_problems": [
      "Excessive Polygon Counts Causing FPS Drops",
      "Uncanny Valley Skin Shaders"
    ],
    "creative_methods": [
      "Subsurface Scattering Shading",
      "Modular Trim Sheet Optimization"
    ],
    "output_types": [
      "FBX / OBJ 3D Model with PBR Maps",
      "ZBrush Tool Project (.ztl)"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_character_animator",
    "category_id": "cat_videogames_digital",
    "name": "2D / 3D Character Animator",
    "slug": "character-animator-2d-3d",
    "description": "Keyframe weight and timing, motion capture (Mocap) data cleanup, squash and stretch physics, and combat attack frame data.",
    "capabilities": [
      "12 Principles of Animation",
      "Mocap Data Cleanup & Retargeting",
      "Combat Animation Frame Data Tuning"
    ],
    "typical_deliverables": [
      "Game Character Animation State Machine",
      "Cinematic Cutscene Animation",
      "Attack Combo Frame Set"
    ],
    "typical_services": [
      "Character Animation Production",
      "Motion Capture Direction & Polish"
    ],
    "industries": [
      "Game Studios",
      "Animation Studios",
      "AR/VR Avatars"
    ],
    "business_problems": [
      "Weightless Floating Character Movement",
      "Clunky Attack Latency"
    ],
    "creative_methods": [
      "Anticipation and Overshoot Staging",
      "Pose-to-Pose Keyframing"
    ],
    "output_types": [
      "FBX Animation Takes",
      "Unreal Blendspace Asset"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_rigging_tech_artist",
    "category_id": "cat_videogames_digital",
    "name": "Rigging & Technical Artist",
    "slug": "rigging-technical-artist",
    "description": "IK/FK bone skeletons, facial blendshape rigs, HLSL shader writing, cloth physics simulation, and Python pipeline automation.",
    "capabilities": [
      "Complex Character Skeletal Rigging",
      "HLSL/GLSL Custom Shader Coding",
      "Physics Cloth & Hair Sim Setup"
    ],
    "typical_deliverables": [
      "Production Character Rig with UI Controls",
      "Custom Volumetric Water/Fire Shader",
      "Automated Export Pipeline Tool"
    ],
    "typical_services": [
      "Advanced Character Rigging",
      "Technical Art & Shader Optimization"
    ],
    "industries": [
      "AAA Game Studios",
      "VFX Houses",
      "Virtual Production"
    ],
    "business_problems": [
      "Mesh Skinning Artifacts at Joint Bends",
      "Slow Manual Export Pipeline Causing Bottlenecks"
    ],
    "creative_methods": [
      "Dual-Quaternion Skinning",
      "Vertex Color Shader Blending"
    ],
    "output_types": [
      "Rigged Maya Binary File (.mb)",
      "Unreal Material Functions"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_voxel_pixel_artist",
    "category_id": "cat_videogames_digital",
    "name": "Voxel & Pixel Artist",
    "slug": "voxel-pixel-artist",
    "description": "Sub-pixel animation, isometric pixel art landscapes, Magicavoxel 3D architectural scenes, and retro aesthetic styling.",
    "capabilities": [
      "Sub-Pixel Movement Animation",
      "MagicaVoxel Raytracing",
      "Limited Palette Indexing"
    ],
    "typical_deliverables": [
      "Isometric Pixel City Map",
      "Voxel 3D Asset Pack",
      "Animated Pixel Character Spritesheet"
    ],
    "typical_services": [
      "Retro Pixel Art Direction",
      "Voxel Metaverse Asset Crafting"
    ],
    "industries": [
      "Indie Games",
      "Metaverse Platforms",
      "Retro Commercials"
    ],
    "business_problems": [
      "Inconsistent Pixel Scaling (Mixels)",
      "Muddy Color Choices in Low Resolution"
    ],
    "creative_methods": [
      "Hand-Crafted Dithering",
      "Color Cluster Optimization"
    ],
    "output_types": [
      "PNG Spritesheets with JSON Data",
      "VOX 3D Voxel Files"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_creative_coder",
    "category_id": "cat_videogames_digital",
    "name": "Creative Technologist / Creative Coder",
    "slug": "creative-technologist-coder",
    "description": "TouchDesigner generative visuals, GLSL compute shaders, computer vision camera tracking, and interactive kinetic museum installations.",
    "capabilities": [
      "TouchDesigner & Notch Realtime Visuals",
      "GLSL Compute Shader Math",
      "Computer Vision Tracking (OpenCV)"
    ],
    "typical_deliverables": [
      "Real-Time Generative Visual Engine",
      "Interactive Projection Mapping Code",
      "Sensor Hardware Bridge Interface"
    ],
    "typical_services": [
      "Interactive Installation Development",
      "Live Concert Generative Visual Systems"
    ],
    "industries": [
      "Experiential Agencies",
      "Museums",
      "Stage Shows"
    ],
    "business_problems": [
      "Static Pre-rendered Videos Lacking Interactivity",
      "Sensor Lag in Public Exhibits"
    ],
    "creative_methods": [
      "Reaction-Diffusion Mathematical Algorithms",
      "Particle Flock Swarm Physics"
    ],
    "output_types": [
      "TouchDesigner Project (.toe)",
      "WebGL Live Interactive Build"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_product_designer",
    "category_id": "cat_product_spatial",
    "name": "Industrial & Product Designer",
    "slug": "industrial-product-designer",
    "description": "Consumer electronics ergonomics, injection molding CAD in SolidWorks, CMF (Color, Material, Finish), and rapid prototyping.",
    "capabilities": [
      "SolidWorks Parametric CAD",
      "DFM (Design for Manufacturing)",
      "CMF Strategy & Specifications"
    ],
    "typical_deliverables": [
      "Production STEP CAD Files",
      "Working 3D Printed Functional Prototypes",
      "CMF Specification Document"
    ],
    "typical_services": [
      "Turnkey Industrial Product Design",
      "Ergonomic Hardware Innovation"
    ],
    "industries": [
      "Consumer Electronics",
      "Medical Devices",
      "Automotive Mobility"
    ],
    "business_problems": [
      "Uncomfortable Hand Grip Ergonomics",
      "High Tooling Costs from Non-Manufacturable Geometry"
    ],
    "creative_methods": [
      "Form Follows Function Minimalism",
      "Tactile Touchpoint Refinement"
    ],
    "output_types": [
      "STEP / IGES Production Files",
      "Photorealistic Keyshot Renders"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_furniture_designer",
    "category_id": "cat_product_spatial",
    "name": "Furniture & Object Designer",
    "slug": "furniture-object-designer",
    "description": "Sculptural lounge chairs, mass-production joinery, cast aluminum tables, and high-end collectible design pieces.",
    "capabilities": [
      "Furniture Structural Ergonomics",
      "Metal Casting & Wood Joinery",
      "Limited Edition Collectible Design"
    ],
    "typical_deliverables": [
      "Full-Scale Working Chair Prototype",
      "Manufacturing Cutting Blueprints",
      "Design Gallery Exhibition Pieces"
    ],
    "typical_services": [
      "Furniture Collection Design",
      "Custom Hospitality Furniture Crafting"
    ],
    "industries": [
      "High-End Furniture Brands",
      "Design Art Galleries",
      "Luxury Hotels"
    ],
    "business_problems": [
      "Wobbly Unstable Furniture Joints",
      "Generic Catalog Clones"
    ],
    "creative_methods": [
      "Monolithic Silhouette Sculpting",
      "Honest Materiality Expression"
    ],
    "output_types": [
      "Manufacture-Ready Blueprints",
      "Physical Prototype Chair"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_interior_architect",
    "category_id": "cat_product_spatial",
    "name": "Interior Architect / Spatial Designer",
    "slug": "interior-architect-spatial",
    "description": "Spatial flow planning, bespoke millwork details, material palettes (marble, bronze, linen), and luxury architectural lighting.",
    "capabilities": [
      "Space Planning & Circulation",
      "Custom Architectural Millwork Detailing",
      "Material & Texture Harmonization"
    ],
    "typical_deliverables": [
      "Full Architectural Interior Construction Plans",
      "Material Sample Finish Board",
      "3D Photorealistic Interior Walkthroughs"
    ],
    "typical_services": [
      "Luxury Residential Interior Architecture",
      "Flagship Retail Store Spatial Design"
    ],
    "industries": [
      "Luxury Real Estate",
      "High-End Retail Flagships",
      "Michelin Restaurants"
    ],
    "business_problems": [
      "Cramped Inefficient Circulation",
      "Cold Lighting in Hospitality Venues"
    ],
    "creative_methods": [
      "Axial Symmetry Alignment",
      "Layered Ambient Illumination"
    ],
    "output_types": [
      "Architectural Drawing Set (PDF/DWG)",
      "Finish Specification Schedule"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_packaging_designer",
    "category_id": "cat_product_spatial",
    "name": "Structural Packaging Designer",
    "slug": "structural-packaging-designer",
    "description": "Dieline engineering, zero-plastic folding cartons, luxury unboxing mechanics, and embossing foil finishing.",
    "capabilities": [
      "Paperboard Dieline Geometry",
      "Unboxing Kinetic Theater",
      "Sustainable Material Folding"
    ],
    "typical_deliverables": [
      "Vector Packaging Dieline Files",
      "Physical Unboxing Mockup Samples",
      "Drop-Test Structural Certifications"
    ],
    "typical_services": [
      "Luxury Structural Packaging Design",
      "Eco-Sustainable Packaging Transition"
    ],
    "industries": [
      "Perfumes & Cosmetics",
      "Fine Spirits & Wines",
      "Consumer Tech Unboxing"
    ],
    "business_problems": [
      "Torn Box Flaps during Opening",
      "Excessive Non-Recyclable Plastic Foam"
    ],
    "creative_methods": [
      "Magnetic Closure Reveal Mechanics",
      "Friction-Fit Precision Cardboard Inserts"
    ],
    "output_types": [
      "Vector Dieline (AI/EPS)",
      "Physical White Sample Mockups"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_olfactory_perfumer",
    "category_id": "cat_product_spatial",
    "name": "Olfactory Designer (Perfumer / Nose)",
    "slug": "olfactory-designer-perfumer",
    "description": "Haute parfumerie formula creation, raw material extraction (Oud, Iris, Rose de Mai), and spatial brand olfactory identity.",
    "capabilities": [
      "Chemical Olfactory Formulation",
      "Head-Heart-Base Note Architecture",
      "Atmospheric Scent Diffusion Calibration"
    ],
    "typical_deliverables": [
      "Master Perfume Concentrate Formula",
      "Brand Spatial Scent Identity Concentrate",
      "Stability & IFRA Safety Dossier"
    ],
    "typical_services": [
      "Haute Parfumerie Commission",
      "Luxury Hotel Scent Branding"
    ],
    "industries": [
      "Niche Perfumery Houses",
      "Luxury Hotel Chains",
      "Private Clients"
    ],
    "business_problems": [
      "Synthetic Scent Headaches for Guests",
      "Quick Scent Evaporation"
    ],
    "creative_methods": [
      "Tincture Aging",
      "Molecular Fractionation of Botanicals"
    ],
    "output_types": [
      "Pure Perfume Concentrate Flacon",
      "IFRA Compliance & Formula Dossier"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_culinary_experience",
    "category_id": "cat_product_spatial",
    "name": "Culinary & Food Experience Designer",
    "slug": "culinary-food-experience-designer",
    "description": "Molecular gastronomy plating concepts, multi-sensory dining narratives, food texture innovation, and culinary installations.",
    "capabilities": [
      "Multi-Sensory Flavor Pairing",
      "Sculptural Food Plating",
      "Precision Texture Modification"
    ],
    "typical_deliverables": [
      "Michelin Multi-Course Menu Architecture",
      "Edible Sensory Installation",
      "Culinary Protocol Guidebook"
    ],
    "typical_services": [
      "Gastronomic Creative Direction",
      "Immersive Culinary Event Design"
    ],
    "industries": [
      "Fine Dining",
      "Luxury Event Galas",
      "FoodTech Brands"
    ],
    "business_problems": [
      "Tasting Menus Lacking Narrative Flow",
      "Uninspired Visual Presentation of Dishes"
    ],
    "creative_methods": [
      "Cryogenic Flash Freezing",
      "Fermentation Flavor Stacking"
    ],
    "output_types": [
      "Culinary Concept Bible",
      "Signature Dish Protocols & Recipes"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_landscape_architect",
    "category_id": "cat_product_spatial",
    "name": "Landscape Architect / Urban Green Designer",
    "slug": "landscape-architect-urban-green",
    "description": "Botanical ecosystem design, public parks, biophilic rooftop forests, and rainwater swale civil engineering.",
    "capabilities": [
      "Botanical Biodiversity Selection",
      "Topographic Water Drainage Design",
      "Urban Biophilic Integration"
    ],
    "typical_deliverables": [
      "Master Landscape Architectural Plans",
      "Botanical Planting Schedules",
      "Irrigation & Drainage Drawings"
    ],
    "typical_services": [
      "Urban Park Master Planning",
      "Luxury Estate Botanical Architecture"
    ],
    "industries": [
      "City Municipalities",
      "Sustainable Urban Developments",
      "Private Botanical Estates"
    ],
    "business_problems": [
      "Urban Heat Island Effect",
      "Dying Plants from Poor Soil Drainage"
    ],
    "creative_methods": [
      "Microclimate Engineering with Native Species",
      "Permeable Pavement Swales"
    ],
    "output_types": [
      "Full Landscape Drawing Set (DWG/PDF)",
      "Plant Specification Catalog"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_copywriter_conceptor",
    "category_id": "cat_advertising_brand",
    "name": "Advertising Copywriter / Creative Conceptor",
    "slug": "advertising-copywriter-conceptor",
    "description": "Memorable brand slogans, billboard manifestos, 360 integrated campaign creative concepts, and tone-of-voice guides.",
    "capabilities": [
      "High-Impact Punchy Slogans",
      "Narrative Campaign Manifestos",
      "Brand Voice Codification"
    ],
    "typical_deliverables": [
      "Campaign Concept Deck",
      "Master Copywriting Guidelines Book",
      "Headline & Body Copy Suites"
    ],
    "typical_services": [
      "Global Brand Campaign Conceptualization",
      "Tone of Voice Development"
    ],
    "industries": [
      "Advertising Agencies",
      "Global Consumer Brands",
      "Disruptive Tech Startups"
    ],
    "business_problems": [
      "Forgettable Corporate Clichés",
      "Tone Inconsistency Across Global Markets"
    ],
    "creative_methods": [
      "Provocative Paradox Hook",
      "Cadenced Rhythmic Headline Crafting"
    ],
    "output_types": [
      "Campaign Master Copy Deck (PDF)",
      "Tone of Voice Bible"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_creative_director_ad",
    "category_id": "cat_advertising_brand",
    "name": "Creative Director (Advertising / Agency)",
    "slug": "creative-director-advertising",
    "description": "Leads multi-disciplinary creative pitches, Super Bowl commercial strategies, and bold cultural brand stunts.",
    "capabilities": [
      "Creative Vision Stewardship",
      "Major Brand Pitch Leadership",
      "Cultural Brand Activation"
    ],
    "typical_deliverables": [
      "Master Pitch Creative Presentation",
      "360 Campaign Ecosystem Strategy",
      "Production Execution Oversight"
    ],
    "typical_services": [
      "Agency Creative Leadership",
      "Brand Transformation Direction"
    ],
    "industries": [
      "Global Advertising Agencies",
      "Fortune 500 Brands",
      "Cultural Institutions"
    ],
    "business_problems": [
      "Risk-Averse Boring Campaigns",
      "Losing Multi-Million Dollar Agency Pitches"
    ],
    "creative_methods": [
      "Cultural Conversation Disruption",
      "Emotion-First Visual Metaphors"
    ],
    "output_types": [
      "Executive Creative Pitch Deck",
      "Campaign Master Playbook"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_brand_identity_strategist",
    "category_id": "cat_advertising_brand",
    "name": "Brand Identity & Design Strategist",
    "slug": "brand-identity-design-strategist",
    "description": "Dynamic visual identity systems, corporate brand positioning matrices, logo architectures, and digital design tokens.",
    "capabilities": [
      "Brand Positioning & Purpose Definition",
      "Comprehensive Visual Identity Systems",
      "Design Token Architecture"
    ],
    "typical_deliverables": [
      "Comprehensive Brand Identity System Manual (100+ pages)",
      "Vector Master Logo & Icon Suite",
      "Digital Design Tokens & Figma Library"
    ],
    "typical_services": [
      "Complete Corporate Rebranding",
      "New Venture Brand Foundation"
    ],
    "industries": [
      "Fintech & Tech Scaleups",
      "Global Conglomerates",
      "Luxury Groups"
    ],
    "business_problems": [
      "Fragmented Unprofessional Visual Image",
      "Brand Dilution Following Rapid Global Expansion"
    ],
    "creative_methods": [
      "Semiotics Positioning Mapping",
      "Mathematical Grid Logo Construction"
    ],
    "output_types": [
      "Brand Guidelines PDF",
      "Master Figma Design System File"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_motion_graphics_designer",
    "category_id": "cat_advertising_brand",
    "name": "Motion Graphics Designer",
    "slug": "motion-graphics-designer",
    "description": "Kinetic 3D typography, animated brand idents in After Effects/Cinema 4D, UI motion choreography, and digital billboard loops.",
    "capabilities": [
      "Kinetic Typography Animation",
      "Cinema 4D & Redshift 3D Motion",
      "UI Motion Curve Choreography"
    ],
    "typical_deliverables": [
      "Broadcast Ident Package",
      "Animated Logo & Kinetic System",
      "Times Square 3D Anamorphic Billboard Video"
    ],
    "typical_services": [
      "Brand Motion System Design",
      "Product Launch Video Animation"
    ],
    "industries": [
      "Broadcasting Networks",
      "Tech Platforms",
      "Outdoor Spectaculars"
    ],
    "business_problems": [
      "Static Dull Digital Brand Assets",
      "Choppy Unnatural UI Transitions"
    ],
    "creative_methods": [
      "Easing Curve Graph Calibration",
      "Physics-Driven Inertia Simulations"
    ],
    "output_types": [
      "ProRes 4444 Alpha Motion Assets",
      "Lottie / JSON Web Animations"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_ux_ui_designer",
    "category_id": "cat_advertising_brand",
    "name": "UX / UI Digital Product Designer",
    "slug": "ux-ui-digital-product-designer",
    "description": "Figma component systems, user journey wireframing, micro-interactions, WCAG AA accessibility, and responsive web/mobile interfaces.",
    "capabilities": [
      "Figma Design System Architecture",
      "User Experience Research & Wireframing",
      "Accessibility (WCAG AA) Compliance"
    ],
    "typical_deliverables": [
      "Production Ready Figma UI Design System",
      "Interactive User Flow Prototypes",
      "UX Usability Research Report"
    ],
    "typical_services": [
      "Enterprise SaaS UI/UX Overhaul",
      "Mobile App Product Design"
    ],
    "industries": [
      "SaaS Enterprise Platforms",
      "Fintech Mobile Apps",
      "Consumer Tech"
    ],
    "business_problems": [
      "User Dropoff in Multi-Step Checkout",
      "Cluttered Navigation in Complex Enterprise Portals"
    ],
    "creative_methods": [
      "Atomic Design Component Hierarchy",
      "Fitts’s Law Touch Target Placement"
    ],
    "output_types": [
      "Figma Design File (.fig)",
      "Interactive Prototype Link"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_architect",
    "category_id": "cat_arch_heritage",
    "name": "Architect / Structural Designer",
    "slug": "architect-structural-designer",
    "description": "BIM Revit parametric modeling, passive solar building envelope design, spatial circulation, and structural building permits.",
    "capabilities": [
      "BIM Revit Architecture Modeling",
      "Passive Environmental Energy Design",
      "Structural Permitting Blueprints"
    ],
    "typical_deliverables": [
      "Full Architectural Permitting Plans",
      "BIM 3D Model",
      "Construction Section Details"
    ],
    "typical_services": [
      "Corporate Headquarters Architecture",
      "Sustainable Residential Building Design"
    ],
    "industries": [
      "Real Estate Development",
      "Institutional Buildings",
      "Private Clients"
    ],
    "business_problems": [
      "Excessive Building Energy Consumption",
      "Inefficient Floorplate Utilization"
    ],
    "creative_methods": [
      "Parametric Bioclimatic Facades",
      "Cantilevered Structural Geometry"
    ],
    "output_types": [
      "Revit Project File (.rvt)",
      "Architectural Drawing Sets (DWG/PDF)"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_heritage_architect",
    "category_id": "cat_arch_heritage",
    "name": "Heritage & Restoration Architect",
    "slug": "heritage-restoration-architect",
    "description": "Historic monument diagnostic surveys, lime mortar masonry restoration, adaptive reuse of heritage buildings, and UNESCO compliance.",
    "capabilities": [
      "Historic Monument Diagnostics",
      "Lime Mortar & Masonry Conservation",
      "Adaptive Reuse Architecture"
    ],
    "typical_deliverables": [
      "Monument Historic Diagnostic Report",
      "Heritage Restoration Blueprints",
      "Conservation Materials Schedule"
    ],
    "typical_services": [
      "Historical Landmark Restoration",
      "Adaptive Reuse Transformation"
    ],
    "industries": [
      "Government Heritage Agencies",
      "Historic Palaces & Castles",
      "UNESCO World Heritage Sites"
    ],
    "business_problems": [
      "Dampness Degrading Ancient Stone Walls",
      "Modern Regulations Incompatible with Historic Fabric"
    ],
    "creative_methods": [
      "Traditional Lime & Stone Anostosis",
      "Non-Destructive Laser Scanning"
    ],
    "output_types": [
      "Restoration Plan Dossier (PDF)",
      "3D Point Cloud Diagnostic Scan"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_museum_scenographer",
    "category_id": "cat_arch_heritage",
    "name": "Museum Scenographer / Exhibition Designer",
    "slug": "museum-scenographer-exhibition",
    "description": "Museum visitor path narrative choreography, conservation microclimate showcases, didactic graphics, and multimedia exhibit staging.",
    "capabilities": [
      "Museum Visitor Flow Choreography",
      "Climate-Controlled Showcase Design",
      "Didactic Spatial Graphics Integration"
    ],
    "typical_deliverables": [
      "Exhibition Scenography Master Plan",
      "Showcase Fabrication Blueprints",
      "Interactive Exhibit Walkthrough"
    ],
    "typical_services": [
      "Major Museum Exhibition Scenography",
      "Permanent Gallery Redesign"
    ],
    "industries": [
      "National Museums",
      "Cultural Pavilions",
      "Art Biennales"
    ],
    "business_problems": [
      "Visitor Bottlenecks Around Hero Artifacts",
      "Poor Conservation Lighting Damaging Sensitive Art"
    ],
    "creative_methods": [
      "Narrative Spatial Journeying",
      "Fiber-Optic Micro-Showcase Lighting"
    ],
    "output_types": [
      "Exhibition Architectural Plans (DWG/PDF)",
      "Showcase Fabrication Package"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_exhibition_curator",
    "category_id": "cat_arch_heritage",
    "name": "Exhibition Curator",
    "slug": "exhibition-curator",
    "description": "Artistic curation theme development, museum artifact loan negotiations, scholarly exhibition catalog essays, and artist selection.",
    "capabilities": [
      "Scholarly Curatorial Theming",
      "International Artifact Loan Negotiation",
      "Exhibition Catalog Authorship"
    ],
    "typical_deliverables": [
      "Curatorial Concept Statement",
      "Published Exhibition Catalog Book",
      "Master Artworks Checklist & Provenance"
    ],
    "typical_services": [
      "Guest Curator for Biennales",
      "Museum Permanent Collection Curation"
    ],
    "industries": [
      "Modern Art Museums",
      "International Art Biennales",
      "Corporate Art Collections"
    ],
    "business_problems": [
      "Superficial Disjointed Art Selections",
      "Failure to Engage Contemporary Intellectual Discourse"
    ],
    "creative_methods": [
      "Historical Dialectic Juxtaposition",
      "Thematic Counterpoint Grouping"
    ],
    "output_types": [
      "Curatorial Dossier",
      "Hardcover Exhibition Catalog"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_video_journalist",
    "category_id": "cat_media_journalism",
    "name": "Video Journalist / Documentary Producer",
    "slug": "video-journalist-documentary",
    "description": "Investigative field reporting, documentary interview direction, geopolitical conflict coverage, and broadcast factual production.",
    "capabilities": [
      "Investigative Journalism Research",
      "High-Risk Field Production",
      "Documentary Interview Mastery"
    ],
    "typical_deliverables": [
      "Feature Investigative Documentary Film",
      "Short-Form Video News Investigation",
      "Fact-Checking Archival Dossier"
    ],
    "typical_services": [
      "Documentary Production",
      "Investigative Video Reporting"
    ],
    "industries": [
      "Broadcast News Networks",
      "Streaming Documentary Platforms",
      "Human Rights NGOs"
    ],
    "business_problems": [
      "Superficial Clickbait Journalism",
      "Unverified Sources & Fake News Accusations"
    ],
    "creative_methods": [
      "Long-Form Observational Cinema Verité",
      "Deep Open-Source Intelligence (OSINT) Verification"
    ],
    "output_types": [
      "Broadcast Master Video (ProRes)",
      "Source Verification Dossier"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_podcast_producer",
    "category_id": "cat_media_journalism",
    "name": "Podcast Producer / Audio Storyteller",
    "slug": "podcast-producer-storyteller",
    "description": "Narrative audio journalism, binaural sound design storytelling, guest interview coaching, and serialized podcast distribution.",
    "capabilities": [
      "Serialized Audio Narrative Structuring",
      "Binaural Immersive Sound Design",
      "Audio Script Writing & Host Coaching"
    ],
    "typical_deliverables": [
      "Serialized Podcast Season Master Files",
      "Detailed Episode Audio Scripts",
      "Podcast Show Identity & Trailer"
    ],
    "typical_services": [
      "Original Podcast Series Creation",
      "Executive Branded Podcast Production"
    ],
    "industries": [
      "Audio Streaming Networks",
      "Media Publishers",
      "Corporate Knowledge Hubs"
    ],
    "business_problems": [
      "Boring Rambling Interview Formats",
      "Poor Home-Microphone Audio Quality"
    ],
    "creative_methods": [
      "Sound-Rich Narrative Scoring",
      "Tension-Hook Cold Opens"
    ],
    "output_types": [
      "Master Broadcast WAV Audio Episodes",
      "Show Bible & Episode Transcripts"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_digital_video_creator",
    "category_id": "cat_media_journalism",
    "name": "Digital Video Creator / Show Host",
    "slug": "digital-video-creator-host",
    "description": "High-retention YouTube video production, studio set hosting, viral pacing hooks, and digital community audience engagement.",
    "capabilities": [
      "High-Retention Pacing & Hooks",
      "On-Camera Charismatic Hosting",
      "Thumbnail & Title Optimization"
    ],
    "typical_deliverables": [
      "Weekly Produced Video Show Episode",
      "High-CTR YouTube Thumbnails",
      "Social Short-Form Clips (Reels/TikTok)"
    ],
    "typical_services": [
      "Digital Video Show Production",
      "Brand Ambassador Hosting"
    ],
    "industries": [
      "Digital Media Channels",
      "Tech & Science Platforms",
      "Educational Media"
    ],
    "business_problems": [
      "Audience Drop-off in First 30 Seconds",
      "Low Click-Through Rate on YouTube"
    ],
    "creative_methods": [
      "Pattern Interrupt Visuals",
      "Curiosity Gap Storytelling"
    ],
    "output_types": [
      "4K Video Master (MP4/ProRes)",
      "Photoshop Master Thumbnail (.psd)"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  },
  {
    "id": "skill_editorial_cartoonist",
    "category_id": "cat_media_journalism",
    "name": "Editorial Cartoonist / Satirical Illustrator",
    "slug": "editorial-cartoonist-satirical",
    "description": "Sharp political satire cartoons, caricature exaggeration, geopolitical ironies, and editorial newspaper front pages.",
    "capabilities": [
      "Satirical Political Caricature",
      "Punchline Visual Irony",
      "Rapid Response Inking"
    ],
    "typical_deliverables": [
      "Daily Newspaper Editorial Cartoon",
      "Satirical Caricature Portrait Series",
      "Graphic Commentary Book"
    ],
    "typical_services": [
      "Daily Newspaper Cartoonist Column",
      "Satirical Magazine Cover Art"
    ],
    "industries": [
      "National Newspapers",
      "Satirical Magazines",
      "Digital Political Portals"
    ],
    "business_problems": [
      "Heavy-Handed Unfunny Metaphors",
      "Unrecognizable Political Caricatures"
    ],
    "creative_methods": [
      "Ironical Juxtaposition",
      "Expressive Anatomical Distortion"
    ],
    "output_types": [
      "Print-Ready High-Res Line Art (TIFF/PNG)",
      "Vectorized Cartoon File"
    ],
    "status": "active",
    "created_at": "2026-01-01T00:00:00.000Z",
    "updated_at": "2026-01-01T00:00:00.000Z"
  }
];
