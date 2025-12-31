// =============================================================================
// VISION HOME AI - COMPREHENSIVE STYLE LIBRARY DATA
// =============================================================================
// Real images from Unsplash, complete style information, collections
// =============================================================================

export interface ColorSwatch {
  name: string;
  hex: string;
}

export interface StyleExample {
  beforeUrl: string;
  afterUrl: string;
  caption: string;
}

export interface StyleData {
  id: string;
  slug: string;
  name: string;
  description: string;
  longDescription: string;
  category: 'exterior' | 'interior' | 'outdoor' | 'landscaping';
  aesthetic: 'modern' | 'traditional' | 'rustic' | 'contemporary' | 'transitional' | 'coastal' | 'industrial' | 'farmhouse' | 'minimalist' | 'bohemian' | 'mediterranean' | 'craftsman';
  imageUrl: string;
  galleryUrls: string[];
  colorPalette: ColorSwatch[];
  compatibleTypes: string[];
  compatibleMaterials: string[];
  costImpact: 'budget' | 'moderate' | 'premium' | 'luxury';
  costMultiplier: number;
  popularityScore: number;
  tags: string[];
  tips: string[];
  featured?: boolean;
  new?: boolean;
}

export interface StyleCollection {
  id: string;
  name: string;
  description: string;
  imageUrl: string;
  styleIds: string[];
  badge?: string;
}

// =============================================================================
// EXTERIOR STYLES
// =============================================================================

export const EXTERIOR_STYLES: StyleData[] = [
  {
    id: 'modern-farmhouse',
    slug: 'modern-farmhouse',
    name: 'Modern Farmhouse',
    description: 'Clean lines meet rustic charm with white exteriors and black accents',
    longDescription: 'The Modern Farmhouse style combines the simplicity of modern design with warm, rustic farmhouse elements. Characterized by white or light-colored exteriors, black window frames and accents, board and batten siding, and metal roofing details. This style creates a welcoming yet sophisticated appearance that has become one of the most popular exterior designs.',
    category: 'exterior',
    aesthetic: 'farmhouse',
    imageUrl: 'https://images.unsplash.com/photo-1449844908441-8829872d2607?w=800&q=80',
    galleryUrls: [
      'https://images.unsplash.com/photo-1449844908441-8829872d2607?w=1200&q=80',
      'https://images.unsplash.com/photo-1572120360610-d971b9d7767c?w=1200&q=80',
      'https://images.unsplash.com/photo-1605276374104-dee2a0ed3cd6?w=1200&q=80',
    ],
    colorPalette: [
      { name: 'Pure White', hex: '#FFFFFF' },
      { name: 'Matte Black', hex: '#1a1a1a' },
      { name: 'Warm Gray', hex: '#9CA3AF' },
      { name: 'Natural Wood', hex: '#8B7355' },
      { name: 'Sage Green', hex: '#9CAF88' },
    ],
    compatibleTypes: ['siding', 'roofing', 'windows', 'doors', 'trim_accents', 'exterior_paint'],
    compatibleMaterials: ['fiber_cement', 'engineered_wood', 'standing_seam_metal', 'wood_cedar'],
    costImpact: 'moderate',
    costMultiplier: 1.15,
    popularityScore: 95,
    tags: ['trending', 'family-friendly', 'timeless', 'resale-value'],
    tips: [
      'Use board and batten siding on gables for authentic look',
      'Black windows create the signature contrast',
      'Add a metal roof accent over the porch',
      'Incorporate natural wood elements at entry',
    ],
    featured: true,
  },
  {
    id: 'craftsman-classic',
    slug: 'craftsman-classic',
    name: 'Craftsman Classic',
    description: 'Timeless American design with tapered columns and detailed woodwork',
    longDescription: 'Craftsman style homes are defined by their attention to natural materials and handcrafted details. Features include low-pitched roofs with wide eaves, tapered columns on stone pedestals, exposed rafters, and extensive use of natural materials. This enduring style emphasizes quality construction and harmonious design.',
    category: 'exterior',
    aesthetic: 'craftsman',
    imageUrl: 'https://images.unsplash.com/photo-1518780664697-55e3ad937233?w=800&q=80',
    galleryUrls: [
      'https://images.unsplash.com/photo-1518780664697-55e3ad937233?w=1200&q=80',
      'https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?w=1200&q=80',
    ],
    colorPalette: [
      { name: 'Forest Green', hex: '#228B22' },
      { name: 'Warm Brown', hex: '#8B4513' },
      { name: 'Cream', hex: '#FFFDD0' },
      { name: 'Stone Gray', hex: '#708090' },
      { name: 'Burgundy', hex: '#722F37' },
    ],
    compatibleTypes: ['siding', 'roofing', 'windows', 'doors', 'trim_accents', 'exterior_paint'],
    compatibleMaterials: ['wood_cedar', 'stone_veneer', 'fiber_cement', 'architectural_shingle'],
    costImpact: 'premium',
    costMultiplier: 1.25,
    popularityScore: 82,
    tags: ['classic', 'character', 'detailed', 'natural-materials'],
    tips: [
      'Tapered columns are essential to the look',
      'Use natural stone for column bases and accents',
      'Exposed rafter tails add authenticity',
      'Earth-tone colors work best',
    ],
    featured: true,
  },
  {
    id: 'contemporary-minimalist',
    slug: 'contemporary-minimalist',
    name: 'Contemporary Minimalist',
    description: 'Sleek, clean design with flat roofs and large windows',
    longDescription: 'Contemporary Minimalist design embraces the "less is more" philosophy with clean geometric lines, expansive glass, and a restrained color palette. This style features flat or low-slope roofs, minimal ornamentation, and a focus on the interplay between solid walls and transparent surfaces.',
    category: 'exterior',
    aesthetic: 'minimalist',
    imageUrl: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800&q=80',
    galleryUrls: [
      'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=1200&q=80',
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&q=80',
    ],
    colorPalette: [
      { name: 'Bright White', hex: '#FAFAFA' },
      { name: 'Charcoal', hex: '#36454F' },
      { name: 'Concrete Gray', hex: '#808080' },
      { name: 'Black', hex: '#000000' },
      { name: 'Natural Wood', hex: '#DEB887' },
    ],
    compatibleTypes: ['siding', 'roofing', 'windows', 'doors', 'trim_accents'],
    compatibleMaterials: ['stucco', 'metal_panel', 'fiber_cement', 'aluminum'],
    costImpact: 'premium',
    costMultiplier: 1.30,
    popularityScore: 78,
    tags: ['modern', 'architectural', 'luxury', 'clean-lines'],
    tips: [
      'Oversized windows are key to this style',
      'Use contrasting materials for visual interest',
      'Keep landscaping minimal and structured',
      'Consider flat roof or butterfly roof design',
    ],
    new: true,
  },
  {
    id: 'coastal-cottage',
    slug: 'coastal-cottage',
    name: 'Coastal Cottage',
    description: 'Beach-inspired charm with soft colors and relaxed details',
    longDescription: 'Coastal Cottage style evokes the relaxed atmosphere of seaside living. Characterized by light, airy colors, natural textures, and weather-resistant materials. Features often include shiplap siding, shutters, metal roofing, and covered porches perfect for ocean breezes.',
    category: 'exterior',
    aesthetic: 'coastal',
    imageUrl: 'https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?w=800&q=80',
    galleryUrls: [
      'https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?w=1200&q=80',
      'https://images.unsplash.com/photo-1523217582562-09d0def993a6?w=1200&q=80',
    ],
    colorPalette: [
      { name: 'Ocean Blue', hex: '#4682B4' },
      { name: 'Sandy Beige', hex: '#F5F5DC' },
      { name: 'Seafoam', hex: '#98D8C8' },
      { name: 'Driftwood', hex: '#A89F91' },
      { name: 'Coral', hex: '#FF7F50' },
    ],
    compatibleTypes: ['siding', 'roofing', 'windows', 'doors', 'trim_accents', 'exterior_paint', 'shutters'],
    compatibleMaterials: ['fiber_cement', 'vinyl', 'standing_seam_metal', 'wood_cedar'],
    costImpact: 'moderate',
    costMultiplier: 1.10,
    popularityScore: 85,
    tags: ['relaxed', 'beach', 'bright', 'welcoming'],
    tips: [
      'Light blue, white, and sandy tones are essential',
      'Add functional shutters for authentic look',
      'Metal roofing handles coastal weather well',
      'Wide porches are characteristic of the style',
    ],
  },
  {
    id: 'mediterranean-villa',
    slug: 'mediterranean-villa',
    name: 'Mediterranean Villa',
    description: 'European elegance with stucco walls and terracotta roofs',
    longDescription: 'Mediterranean style brings Old World European charm with its distinctive terracotta roof tiles, stucco exteriors, and arched openings. This warm, inviting style features wrought iron details, courtyards, and rich earth-tone colors that evoke the Italian and Spanish countryside.',
    category: 'exterior',
    aesthetic: 'mediterranean',
    imageUrl: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&q=80',
    galleryUrls: [
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=1200&q=80',
    ],
    colorPalette: [
      { name: 'Terracotta', hex: '#E2725B' },
      { name: 'Tuscan Yellow', hex: '#FFD700' },
      { name: 'Olive', hex: '#808000' },
      { name: 'Cream Stucco', hex: '#FFF8DC' },
      { name: 'Wrought Iron', hex: '#48494B' },
    ],
    compatibleTypes: ['siding', 'roofing', 'windows', 'doors', 'trim_accents'],
    compatibleMaterials: ['stucco', 'clay_tile', 'stone_veneer', 'wrought_iron'],
    costImpact: 'luxury',
    costMultiplier: 1.40,
    popularityScore: 72,
    tags: ['elegant', 'european', 'warm', 'luxury'],
    tips: [
      'Terracotta or clay tile roofing is essential',
      'Use arched windows and doorways',
      'Add wrought iron railings and details',
      'Courtyard or covered loggia completes the look',
    ],
  },
  {
    id: 'industrial-modern',
    slug: 'industrial-modern',
    name: 'Industrial Modern',
    description: 'Raw materials and urban edge with metal and exposed elements',
    longDescription: 'Industrial Modern style celebrates raw, unfinished materials and urban aesthetics. Features include metal siding, exposed structural elements, large factory-style windows, and a mix of concrete, steel, and reclaimed wood. This bold style makes a strong architectural statement.',
    category: 'exterior',
    aesthetic: 'industrial',
    imageUrl: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800&q=80',
    galleryUrls: [
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1200&q=80',
    ],
    colorPalette: [
      { name: 'Gunmetal', hex: '#2C3539' },
      { name: 'Rust', hex: '#B7410E' },
      { name: 'Concrete', hex: '#95a5a6' },
      { name: 'Black Steel', hex: '#1C1C1C' },
      { name: 'Weathered Wood', hex: '#7D7D7D' },
    ],
    compatibleTypes: ['siding', 'roofing', 'windows', 'doors'],
    compatibleMaterials: ['metal_panel', 'corten_steel', 'concrete', 'aluminum'],
    costImpact: 'premium',
    costMultiplier: 1.35,
    popularityScore: 68,
    tags: ['urban', 'bold', 'architectural', 'unique'],
    tips: [
      'Corten steel creates authentic industrial patina',
      'Large steel-frame windows are essential',
      'Mix materials: metal, concrete, and wood',
      'Consider exposed fasteners for authenticity',
    ],
  },
  {
    id: 'traditional-colonial',
    slug: 'traditional-colonial',
    name: 'Traditional Colonial',
    description: 'Classic American symmetry with brick and shuttered windows',
    longDescription: 'Colonial style represents classic American architecture with its symmetrical facade, centered front door, and evenly spaced windows with shutters. Features include brick or clapboard siding, multi-pane windows, and a simple rectangular footprint that exudes timeless elegance.',
    category: 'exterior',
    aesthetic: 'traditional',
    imageUrl: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800&q=80',
    galleryUrls: [
      'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=1200&q=80',
    ],
    colorPalette: [
      { name: 'Classic Red Brick', hex: '#CB4154' },
      { name: 'Colonial Blue', hex: '#4B6587' },
      { name: 'Cream White', hex: '#FFFDD0' },
      { name: 'Hunter Green', hex: '#355E3B' },
      { name: 'Black', hex: '#000000' },
    ],
    compatibleTypes: ['siding', 'roofing', 'windows', 'doors', 'trim_accents', 'shutters'],
    compatibleMaterials: ['brick', 'vinyl', 'fiber_cement', 'architectural_shingle'],
    costImpact: 'moderate',
    costMultiplier: 1.15,
    popularityScore: 80,
    tags: ['classic', 'timeless', 'symmetrical', 'traditional'],
    tips: [
      'Symmetry is the defining characteristic',
      'Shutters should be sized to cover windows when closed',
      'Use a prominent centered entry door',
      'Multi-pane windows add authenticity',
    ],
  },
];

// =============================================================================
// INTERIOR STYLES
// =============================================================================

export const INTERIOR_STYLES: StyleData[] = [
  {
    id: 'scandinavian-modern',
    slug: 'scandinavian-modern',
    name: 'Scandinavian Modern',
    description: 'Light, airy spaces with functional simplicity and natural elements',
    longDescription: 'Scandinavian design prioritizes light, simplicity, and functionality. Characterized by white walls, natural wood floors, minimal furniture with clean lines, and carefully curated accessories. The style creates calm, uncluttered spaces that feel both warm and sophisticated.',
    category: 'interior',
    aesthetic: 'minimalist',
    imageUrl: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&q=80',
    galleryUrls: [
      'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=1200&q=80',
      'https://images.unsplash.com/photo-1554995207-c18c203602cb?w=1200&q=80',
    ],
    colorPalette: [
      { name: 'Bright White', hex: '#FFFFFF' },
      { name: 'Light Oak', hex: '#D4A574' },
      { name: 'Soft Gray', hex: '#E5E5E5' },
      { name: 'Muted Blue', hex: '#7BA3B8' },
      { name: 'Forest Green', hex: '#4A5D4A' },
    ],
    compatibleTypes: ['living_room', 'bedroom', 'kitchen', 'bathroom', 'flooring', 'interior_paint'],
    compatibleMaterials: ['light_oak', 'white_oak', 'matte_white', 'linen', 'wool'],
    costImpact: 'moderate',
    costMultiplier: 1.15,
    popularityScore: 92,
    tags: ['calming', 'minimal', 'functional', 'bright'],
    tips: [
      'Maximize natural light with sheer curtains',
      'Choose furniture with simple, clean lines',
      'Add warmth with natural wood and textiles',
      'Keep accessories minimal and purposeful',
    ],
    featured: true,
  },
  {
    id: 'mid-century-modern',
    slug: 'mid-century-modern',
    name: 'Mid-Century Modern',
    description: 'Retro elegance with organic shapes and bold accent colors',
    longDescription: 'Mid-Century Modern style celebrates the design innovations of the 1950s-60s with its organic curves, tapered legs, and integration of indoor-outdoor living. Features include statement furniture pieces, bold accent colors, and a mix of natural and manufactured materials.',
    category: 'interior',
    aesthetic: 'modern',
    imageUrl: 'https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?w=800&q=80',
    galleryUrls: [
      'https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?w=1200&q=80',
    ],
    colorPalette: [
      { name: 'Mustard', hex: '#FFDB58' },
      { name: 'Teal', hex: '#008080' },
      { name: 'Burnt Orange', hex: '#CC5500' },
      { name: 'Walnut', hex: '#5C4033' },
      { name: 'Cream', hex: '#FFFDD0' },
    ],
    compatibleTypes: ['living_room', 'bedroom', 'kitchen', 'flooring', 'interior_paint'],
    compatibleMaterials: ['walnut', 'teak', 'leather', 'laminate', 'terrazzo'],
    costImpact: 'moderate',
    costMultiplier: 1.20,
    popularityScore: 88,
    tags: ['retro', 'iconic', 'timeless', 'statement'],
    tips: [
      'Invest in one or two iconic furniture pieces',
      'Use bold colors as accents, not everywhere',
      'Incorporate organic shapes in furniture',
      'Add a statement sunburst mirror or clock',
    ],
    featured: true,
  },
  {
    id: 'modern-farmhouse-interior',
    slug: 'modern-farmhouse-interior',
    name: 'Modern Farmhouse Interior',
    description: 'Cozy rustic meets contemporary comfort',
    longDescription: 'Modern Farmhouse interior design blends rustic charm with contemporary comfort. Features include shiplap walls, barn doors, farmhouse sinks, open shelving, and a neutral color palette with natural textures. The style creates warm, inviting spaces perfect for family living.',
    category: 'interior',
    aesthetic: 'farmhouse',
    imageUrl: 'https://images.unsplash.com/photo-1600210492493-0946911123ea?w=800&q=80',
    galleryUrls: [
      'https://images.unsplash.com/photo-1600210492493-0946911123ea?w=1200&q=80',
      'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=1200&q=80',
    ],
    colorPalette: [
      { name: 'Crisp White', hex: '#FEFEFE' },
      { name: 'Warm Gray', hex: '#A9A9A9' },
      { name: 'Black Iron', hex: '#1C1C1C' },
      { name: 'Natural Wood', hex: '#C4A77D' },
      { name: 'Soft Sage', hex: '#9CAF88' },
    ],
    compatibleTypes: ['living_room', 'bedroom', 'kitchen', 'bathroom', 'flooring', 'interior_paint'],
    compatibleMaterials: ['shiplap', 'reclaimed_wood', 'subway_tile', 'concrete', 'wrought_iron'],
    costImpact: 'moderate',
    costMultiplier: 1.15,
    popularityScore: 94,
    tags: ['cozy', 'family-friendly', 'warm', 'trending'],
    tips: [
      'Shiplap accent walls create instant farmhouse feel',
      'Mix metals: black iron with brushed gold',
      'Use open shelving in the kitchen',
      'Add vintage or antique accessories',
    ],
    featured: true,
  },
  {
    id: 'coastal-interior',
    slug: 'coastal-interior',
    name: 'Coastal Living',
    description: 'Relaxed beach vibes with ocean-inspired colors',
    longDescription: 'Coastal interior design brings the relaxed feeling of beach living indoors. Features light and airy spaces with ocean-inspired blues, sandy neutrals, natural textures like rattan and jute, and nautical accents. The style creates a serene, vacation-like atmosphere.',
    category: 'interior',
    aesthetic: 'coastal',
    imageUrl: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800&q=80',
    galleryUrls: [
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1200&q=80',
    ],
    colorPalette: [
      { name: 'Ocean Blue', hex: '#006994' },
      { name: 'Sandy Beige', hex: '#E3D5C7' },
      { name: 'Seafoam', hex: '#98D8C8' },
      { name: 'Coral', hex: '#FF7F50' },
      { name: 'Driftwood', hex: '#AF9B60' },
    ],
    compatibleTypes: ['living_room', 'bedroom', 'bathroom', 'flooring', 'interior_paint'],
    compatibleMaterials: ['whitewashed_wood', 'rattan', 'sisal', 'linen', 'sea_glass'],
    costImpact: 'moderate',
    costMultiplier: 1.10,
    popularityScore: 86,
    tags: ['relaxed', 'beachy', 'bright', 'airy'],
    tips: [
      'Layer shades of blue and sandy neutrals',
      'Use natural fiber rugs and furniture',
      'Add nautical accessories sparingly',
      'Maximize natural light with light curtains',
    ],
  },
  {
    id: 'industrial-loft',
    slug: 'industrial-loft',
    name: 'Industrial Loft',
    description: 'Urban edge with exposed brick, metal, and raw textures',
    longDescription: 'Industrial Loft style celebrates urban warehouse aesthetics with exposed brick, ductwork, and structural elements. Features include metal fixtures, reclaimed wood, concrete floors, and oversized windows. The style creates dramatic, character-filled spaces.',
    category: 'interior',
    aesthetic: 'industrial',
    imageUrl: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&q=80',
    galleryUrls: [
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=1200&q=80',
    ],
    colorPalette: [
      { name: 'Exposed Brick', hex: '#A0522D' },
      { name: 'Concrete', hex: '#808080' },
      { name: 'Black Steel', hex: '#1C1C1C' },
      { name: 'Aged Wood', hex: '#6B4423' },
      { name: 'Copper', hex: '#B87333' },
    ],
    compatibleTypes: ['living_room', 'bedroom', 'kitchen', 'flooring'],
    compatibleMaterials: ['exposed_brick', 'concrete', 'metal', 'reclaimed_wood', 'steel'],
    costImpact: 'premium',
    costMultiplier: 1.25,
    popularityScore: 75,
    tags: ['urban', 'edgy', 'dramatic', 'character'],
    tips: [
      'Expose or create faux brick accent walls',
      'Use metal pendant lighting',
      'Add leather furniture for warmth',
      'Keep some elements intentionally raw',
    ],
  },
  {
    id: 'bohemian',
    slug: 'bohemian',
    name: 'Bohemian Eclectic',
    description: 'Free-spirited mix of patterns, colors, and global influences',
    longDescription: 'Bohemian style embraces a collected, eclectic aesthetic with layered textiles, global influences, and an abundance of plants. Features include mixed patterns, rich jewel tones, vintage furniture, and handcrafted accessories from around the world.',
    category: 'interior',
    aesthetic: 'bohemian',
    imageUrl: 'https://images.unsplash.com/photo-1522444195799-478538b28823?w=800&q=80',
    galleryUrls: [
      'https://images.unsplash.com/photo-1522444195799-478538b28823?w=1200&q=80',
    ],
    colorPalette: [
      { name: 'Terracotta', hex: '#E2725B' },
      { name: 'Mustard', hex: '#FFDB58' },
      { name: 'Deep Teal', hex: '#014D4E' },
      { name: 'Magenta', hex: '#8B008B' },
      { name: 'Natural Jute', hex: '#C3A37D' },
    ],
    compatibleTypes: ['living_room', 'bedroom', 'interior_paint'],
    compatibleMaterials: ['macrame', 'rattan', 'kilim', 'velvet', 'brass'],
    costImpact: 'budget',
    costMultiplier: 1.0,
    popularityScore: 79,
    tags: ['eclectic', 'colorful', 'layered', 'personal'],
    tips: [
      'Layer rugs, pillows, and throws',
      'Mix patterns but keep colors cohesive',
      'Add lots of plants',
      'Include handcrafted and vintage pieces',
    ],
  },
  {
    id: 'luxury-contemporary',
    slug: 'luxury-contemporary',
    name: 'Luxury Contemporary',
    description: 'Sophisticated elegance with high-end materials and clean design',
    longDescription: 'Luxury Contemporary combines modern clean lines with premium materials and sophisticated finishes. Features include marble surfaces, custom millwork, statement lighting, and curated art. The style creates refined, aspirational spaces that feel both current and timeless.',
    category: 'interior',
    aesthetic: 'contemporary',
    imageUrl: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80',
    galleryUrls: [
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200&q=80',
    ],
    colorPalette: [
      { name: 'Marble White', hex: '#F5F5F5' },
      { name: 'Champagne Gold', hex: '#F7E7CE' },
      { name: 'Charcoal', hex: '#36454F' },
      { name: 'Navy', hex: '#000080' },
      { name: 'Soft Blush', hex: '#FFB6C1' },
    ],
    compatibleTypes: ['living_room', 'bedroom', 'kitchen', 'bathroom', 'flooring'],
    compatibleMaterials: ['marble', 'brass', 'velvet', 'lacquer', 'custom_millwork'],
    costImpact: 'luxury',
    costMultiplier: 1.50,
    popularityScore: 76,
    tags: ['sophisticated', 'elegant', 'high-end', 'refined'],
    tips: [
      'Invest in quality materials over quantity',
      'Use statement lighting as focal points',
      'Keep color palette restrained and elegant',
      'Add texture through premium fabrics',
    ],
    new: true,
  },
];

// =============================================================================
// OUTDOOR LIVING STYLES
// =============================================================================

export const OUTDOOR_STYLES: StyleData[] = [
  {
    id: 'modern-outdoor-living',
    slug: 'modern-outdoor-living',
    name: 'Modern Outdoor Living',
    description: 'Sleek contemporary spaces with clean lines and premium materials',
    longDescription: 'Modern outdoor living spaces feature clean lines, minimalist furniture, and sophisticated materials. Includes linear fire features, infinity-edge pools, composite decking, and frameless glass railings. The style creates seamless indoor-outdoor living.',
    category: 'outdoor',
    aesthetic: 'modern',
    imageUrl: 'https://images.unsplash.com/photo-1600566752355-35792bedcfea?w=800&q=80',
    galleryUrls: [
      'https://images.unsplash.com/photo-1600566752355-35792bedcfea?w=1200&q=80',
    ],
    colorPalette: [
      { name: 'Charcoal', hex: '#36454F' },
      { name: 'Warm White', hex: '#F5F5F0' },
      { name: 'Teak', hex: '#CD853F' },
      { name: 'Slate Blue', hex: '#708090' },
      { name: 'Black', hex: '#000000' },
    ],
    compatibleTypes: ['deck', 'patio', 'pergola', 'pool', 'outdoor_kitchen', 'fencing', 'outdoor_lighting'],
    compatibleMaterials: ['composite', 'porcelain_pavers', 'aluminum', 'glass', 'ipe'],
    costImpact: 'premium',
    costMultiplier: 1.35,
    popularityScore: 88,
    tags: ['sleek', 'sophisticated', 'entertaining', 'luxury'],
    tips: [
      'Use linear fire features as focal points',
      'Frameless glass railings maximize views',
      'Incorporate LED lighting for ambiance',
      'Choose low-maintenance materials',
    ],
    featured: true,
  },
  {
    id: 'rustic-retreat',
    slug: 'rustic-retreat',
    name: 'Rustic Retreat',
    description: 'Natural materials and cozy atmosphere for outdoor relaxation',
    longDescription: 'Rustic outdoor spaces embrace natural materials and comfortable, informal arrangements. Features include cedar or redwood decking, natural stone, Adirondack seating, stone fire pits, and abundant plantings. Creates a warm, welcoming escape.',
    category: 'outdoor',
    aesthetic: 'rustic',
    imageUrl: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=80',
    galleryUrls: [
      'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1200&q=80',
    ],
    colorPalette: [
      { name: 'Cedar', hex: '#C19A6B' },
      { name: 'Natural Stone', hex: '#8B8B7A' },
      { name: 'Forest Green', hex: '#228B22' },
      { name: 'Bark Brown', hex: '#704214' },
      { name: 'Sunset Orange', hex: '#FD5E53' },
    ],
    compatibleTypes: ['deck', 'patio', 'pergola', 'fire_pit', 'fencing'],
    compatibleMaterials: ['cedar', 'pressure_treated', 'natural_stone', 'flagstone', 'timber'],
    costImpact: 'moderate',
    costMultiplier: 1.15,
    popularityScore: 82,
    tags: ['cozy', 'natural', 'informal', 'relaxing'],
    tips: [
      'Use natural stone for authenticity',
      'Include a wood-burning fire pit',
      'Add string lights for evening ambiance',
      'Incorporate native plantings',
    ],
  },
  {
    id: 'tropical-oasis',
    slug: 'tropical-oasis',
    name: 'Tropical Oasis',
    description: 'Resort-style paradise with lush landscaping and water features',
    longDescription: 'Tropical outdoor style creates a resort-like atmosphere with lush plantings, lagoon-style pools, tiki elements, and natural materials. Features include palm trees, tropical flowers, water features, and covered outdoor living spaces.',
    category: 'outdoor',
    aesthetic: 'coastal',
    imageUrl: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=800&q=80',
    galleryUrls: [
      'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=1200&q=80',
    ],
    colorPalette: [
      { name: 'Lagoon Blue', hex: '#00CED1' },
      { name: 'Palm Green', hex: '#228B22' },
      { name: 'Sandy Tan', hex: '#D2B48C' },
      { name: 'Coral Pink', hex: '#F88379' },
      { name: 'Bamboo', hex: '#E3C565' },
    ],
    compatibleTypes: ['pool', 'patio', 'pergola', 'outdoor_kitchen', 'outdoor_lighting'],
    compatibleMaterials: ['natural_stone', 'bamboo', 'thatch', 'travertine', 'river_rock'],
    costImpact: 'luxury',
    costMultiplier: 1.45,
    popularityScore: 76,
    tags: ['resort', 'vacation', 'lush', 'paradise'],
    tips: [
      'Add tropical plantings like palms and birds of paradise',
      'Include water features for sound and movement',
      'Use natural materials like stone and bamboo',
      'Create shaded areas with pergolas or cabanas',
    ],
    new: true,
  },
  {
    id: 'entertainer-backyard',
    slug: 'entertainer-backyard',
    name: 'Entertainer\'s Backyard',
    description: 'Designed for hosting with outdoor kitchen, seating areas, and ambiance',
    longDescription: 'The perfect space for hosting gatherings with multiple zones for cooking, dining, and lounging. Features full outdoor kitchens with built-in grills, bar seating, fire features, and ambient lighting throughout.',
    category: 'outdoor',
    aesthetic: 'contemporary',
    imageUrl: 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=800&q=80',
    galleryUrls: [
      'https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=1200&q=80',
    ],
    colorPalette: [
      { name: 'Slate Gray', hex: '#708090' },
      { name: 'Stainless Steel', hex: '#C0C0C0' },
      { name: 'Granite Black', hex: '#1C1C1C' },
      { name: 'Warm Wood', hex: '#B8860B' },
      { name: 'Fire Orange', hex: '#FF4500' },
    ],
    compatibleTypes: ['outdoor_kitchen', 'patio', 'fire_pit', 'pergola', 'outdoor_lighting', 'deck'],
    compatibleMaterials: ['stainless_steel', 'granite', 'composite', 'stone_veneer', 'concrete'],
    costImpact: 'premium',
    costMultiplier: 1.40,
    popularityScore: 85,
    tags: ['hosting', 'cooking', 'social', 'multi-zone'],
    tips: [
      'Plan distinct zones for cooking, dining, and lounging',
      'Invest in quality built-in appliances',
      'Include ample counter and prep space',
      'Layer lighting for day and evening use',
    ],
  },
];

// =============================================================================
// LANDSCAPING STYLES
// =============================================================================

export const LANDSCAPING_STYLES: StyleData[] = [
  {
    id: 'english-garden',
    slug: 'english-garden',
    name: 'English Garden',
    description: 'Romantic cottage gardens with abundant flowers and winding paths',
    longDescription: 'English Garden style features romantic, overflowing flower beds, meandering pathways, and a mix of perennials and roses. Characterized by its seemingly effortless abundance, this style creates intimate garden rooms and charming vignettes.',
    category: 'landscaping',
    aesthetic: 'traditional',
    imageUrl: 'https://images.unsplash.com/photo-1558293842-c0fd3db86157?w=800&q=80',
    galleryUrls: [
      'https://images.unsplash.com/photo-1558293842-c0fd3db86157?w=1200&q=80',
    ],
    colorPalette: [
      { name: 'Rose Pink', hex: '#FF007F' },
      { name: 'Lavender', hex: '#E6E6FA' },
      { name: 'Garden Green', hex: '#4CAF50' },
      { name: 'Stone Path', hex: '#8B8682' },
      { name: 'White Bloom', hex: '#FFFFFF' },
    ],
    compatibleTypes: ['plants_shrubs', 'hardscape', 'lawn_turf', 'outdoor_lighting', 'fencing'],
    compatibleMaterials: ['flagstone', 'brick', 'gravel', 'boxwood', 'rose'],
    costImpact: 'moderate',
    costMultiplier: 1.20,
    popularityScore: 80,
    tags: ['romantic', 'lush', 'cottage', 'classic'],
    tips: [
      'Layer plants by height and bloom time',
      'Use curved pathways and borders',
      'Include climbing roses on arbors',
      'Add a focal point like a fountain or bench',
    ],
  },
  {
    id: 'modern-minimalist-landscape',
    slug: 'modern-minimalist-landscape',
    name: 'Modern Minimalist',
    description: 'Clean, architectural landscapes with structured plantings',
    longDescription: 'Modern Minimalist landscaping features clean geometric lines, limited plant palette, and carefully placed architectural elements. Includes ornamental grasses, sculptural plants, and hardscape materials like concrete and steel.',
    category: 'landscaping',
    aesthetic: 'minimalist',
    imageUrl: 'https://images.unsplash.com/photo-1598902108854-10e335adac99?w=800&q=80',
    galleryUrls: [
      'https://images.unsplash.com/photo-1598902108854-10e335adac99?w=1200&q=80',
    ],
    colorPalette: [
      { name: 'Concrete Gray', hex: '#808080' },
      { name: 'Grass Green', hex: '#7CFC00' },
      { name: 'Black Mulch', hex: '#1C1C1C' },
      { name: 'White Gravel', hex: '#F0F0F0' },
      { name: 'Corten Rust', hex: '#B7410E' },
    ],
    compatibleTypes: ['hardscape', 'plants_shrubs', 'outdoor_lighting', 'lawn_turf', 'irrigation'],
    compatibleMaterials: ['concrete', 'steel', 'gravel', 'ornamental_grass', 'boxwood'],
    costImpact: 'moderate',
    costMultiplier: 1.15,
    popularityScore: 84,
    tags: ['clean', 'architectural', 'low-maintenance', 'structured'],
    tips: [
      'Use a limited plant palette',
      'Create strong geometric shapes',
      'Add sculptural elements',
      'Use uplighting for drama at night',
    ],
    featured: true,
  },
  {
    id: 'desert-xeriscape',
    slug: 'desert-xeriscape',
    name: 'Desert Xeriscape',
    description: 'Drought-tolerant beauty with succulents and native plants',
    longDescription: 'Xeriscape design creates beautiful, water-wise landscapes using drought-tolerant plants, succulents, cacti, and decorative gravel. Perfect for arid climates, this style combines sustainability with striking visual appeal.',
    category: 'landscaping',
    aesthetic: 'contemporary',
    imageUrl: 'https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?w=800&q=80',
    galleryUrls: [
      'https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?w=1200&q=80',
    ],
    colorPalette: [
      { name: 'Terracotta', hex: '#E2725B' },
      { name: 'Agave Green', hex: '#87A96B' },
      { name: 'Sand', hex: '#C2B280' },
      { name: 'Purple Bloom', hex: '#9370DB' },
      { name: 'Boulder Gray', hex: '#696969' },
    ],
    compatibleTypes: ['plants_shrubs', 'hardscape', 'irrigation', 'outdoor_lighting'],
    compatibleMaterials: ['decomposed_granite', 'boulder', 'agave', 'yucca', 'gravel'],
    costImpact: 'budget',
    costMultiplier: 0.90,
    popularityScore: 78,
    tags: ['water-wise', 'sustainable', 'low-maintenance', 'unique'],
    tips: [
      'Group plants by water needs',
      'Use decomposed granite as ground cover',
      'Add boulders for natural focal points',
      'Include seasonal blooming succulents',
    ],
    new: true,
  },
  {
    id: 'japanese-zen',
    slug: 'japanese-zen',
    name: 'Japanese Zen Garden',
    description: 'Peaceful meditation spaces with rocks, water, and pruned plants',
    longDescription: 'Japanese Zen garden design creates tranquil spaces for meditation and contemplation. Features include carefully raked gravel, moss gardens, pruned trees and shrubs, stone lanterns, and subtle water features. Every element is thoughtfully placed.',
    category: 'landscaping',
    aesthetic: 'minimalist',
    imageUrl: 'https://images.unsplash.com/photo-1553532434-5ab5b6b84993?w=800&q=80',
    galleryUrls: [
      'https://images.unsplash.com/photo-1553532434-5ab5b6b84993?w=1200&q=80',
    ],
    colorPalette: [
      { name: 'Moss Green', hex: '#8A9A5B' },
      { name: 'Sand White', hex: '#F5F5DC' },
      { name: 'Stone Gray', hex: '#708090' },
      { name: 'Bamboo', hex: '#E3C565' },
      { name: 'Water Blue', hex: '#4682B4' },
    ],
    compatibleTypes: ['hardscape', 'plants_shrubs', 'outdoor_lighting', 'irrigation'],
    compatibleMaterials: ['gravel', 'granite', 'bamboo', 'moss', 'river_rock'],
    costImpact: 'premium',
    costMultiplier: 1.30,
    popularityScore: 72,
    tags: ['peaceful', 'meditative', 'artistic', 'symbolic'],
    tips: [
      'Use odd numbers when grouping stones',
      'Create negative space intentionally',
      'Include a water feature or dry stream bed',
      'Prune plants into sculptural shapes',
    ],
  },
  {
    id: 'native-naturalistic',
    slug: 'native-naturalistic',
    name: 'Native Naturalistic',
    description: 'Eco-friendly landscapes with native plants and wildlife habitats',
    longDescription: 'Native Naturalistic landscaping emphasizes indigenous plants that thrive in local conditions without excessive water or maintenance. Creates habitats for pollinators and wildlife while reducing environmental impact.',
    category: 'landscaping',
    aesthetic: 'rustic',
    imageUrl: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=800&q=80',
    galleryUrls: [
      'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=1200&q=80',
    ],
    colorPalette: [
      { name: 'Prairie Gold', hex: '#DAA520' },
      { name: 'Wildflower Purple', hex: '#9370DB' },
      { name: 'Meadow Green', hex: '#7CFC00' },
      { name: 'Earth Brown', hex: '#8B4513' },
      { name: 'Sky Blue', hex: '#87CEEB' },
    ],
    compatibleTypes: ['plants_shrubs', 'lawn_turf', 'hardscape', 'irrigation'],
    compatibleMaterials: ['native_grasses', 'wildflowers', 'mulch', 'natural_stone', 'wood_chips'],
    costImpact: 'budget',
    costMultiplier: 0.85,
    popularityScore: 74,
    tags: ['eco-friendly', 'wildlife', 'sustainable', 'natural'],
    tips: [
      'Research plants native to your region',
      'Include plants that attract pollinators',
      'Allow natural plant movement and spreading',
      'Minimize lawn in favor of meadow areas',
    ],
  },
];

// =============================================================================
// ALL STYLES COMBINED
// =============================================================================

export const ALL_STYLES: StyleData[] = [
  ...EXTERIOR_STYLES,
  ...INTERIOR_STYLES,
  ...OUTDOOR_STYLES,
  ...LANDSCAPING_STYLES,
];

// =============================================================================
// CURATED COLLECTIONS
// =============================================================================

export const STYLE_COLLECTIONS: StyleCollection[] = [
  {
    id: 'modern-farmhouse-package',
    name: 'Modern Farmhouse Package',
    description: 'Complete your home with the most popular style in America. Exterior, interior, and outdoor all coordinated.',
    imageUrl: 'https://images.unsplash.com/photo-1449844908441-8829872d2607?w=800&q=80',
    styleIds: ['modern-farmhouse', 'modern-farmhouse-interior', 'rustic-retreat'],
    badge: 'Most Popular',
  },
  {
    id: 'coastal-living-collection',
    name: 'Coastal Living Collection',
    description: 'Bring the beach home with this complete coastal-inspired design package.',
    imageUrl: 'https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?w=800&q=80',
    styleIds: ['coastal-cottage', 'coastal-interior', 'tropical-oasis'],
    badge: 'Seasonal Pick',
  },
  {
    id: 'contemporary-luxury',
    name: 'Contemporary Luxury',
    description: 'Make a bold statement with modern architecture and premium finishes.',
    imageUrl: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800&q=80',
    styleIds: ['contemporary-minimalist', 'scandinavian-modern', 'modern-outdoor-living', 'modern-minimalist-landscape'],
    badge: 'Premium',
  },
  {
    id: 'budget-friendly-refresh',
    name: 'Budget-Friendly Refresh',
    description: 'Maximum impact for minimum investment. Smart updates that transform your home.',
    imageUrl: 'https://images.unsplash.com/photo-1522444195799-478538b28823?w=800&q=80',
    styleIds: ['bohemian', 'desert-xeriscape', 'native-naturalistic'],
    badge: 'Best Value',
  },
  {
    id: 'timeless-traditional',
    name: 'Timeless Traditional',
    description: 'Classic styles that never go out of fashion. Elegant and enduring.',
    imageUrl: 'https://images.unsplash.com/photo-1518780664697-55e3ad937233?w=800&q=80',
    styleIds: ['craftsman-classic', 'traditional-colonial', 'english-garden'],
  },
];

// =============================================================================
// STYLE QUIZ QUESTIONS
// =============================================================================

export interface QuizQuestion {
  id: string;
  question: string;
  options: {
    id: string;
    text: string;
    image?: string;
    stylePoints: Record<string, number>;
  }[];
}

export const STYLE_QUIZ: QuizQuestion[] = [
  {
    id: 'living-preference',
    question: 'How would you describe your ideal living space?',
    options: [
      { id: 'minimal', text: 'Clean, uncluttered, and calm', stylePoints: { minimalist: 3, modern: 2, contemporary: 2 } },
      { id: 'cozy', text: 'Warm, inviting, and comfortable', stylePoints: { farmhouse: 3, rustic: 2, traditional: 2 } },
      { id: 'bold', text: 'Eclectic, colorful, and personal', stylePoints: { bohemian: 3, mediterranean: 2, coastal: 1 } },
      { id: 'sleek', text: 'Sophisticated, modern, and refined', stylePoints: { modern: 3, industrial: 2, minimalist: 2 } },
    ],
  },
  {
    id: 'color-preference',
    question: 'Which color palette speaks to you?',
    options: [
      { id: 'neutrals', text: 'Whites, grays, and natural wood', stylePoints: { minimalist: 3, farmhouse: 2, modern: 2 } },
      { id: 'earth', text: 'Browns, greens, and warm tones', stylePoints: { rustic: 3, craftsman: 2, traditional: 2 } },
      { id: 'coastal', text: 'Blues, whites, and sandy beiges', stylePoints: { coastal: 3, mediterranean: 2, transitional: 1 } },
      { id: 'bold', text: 'Rich jewel tones and bold accents', stylePoints: { bohemian: 3, industrial: 2, contemporary: 1 } },
    ],
  },
  {
    id: 'material-preference',
    question: 'Which materials do you prefer?',
    options: [
      { id: 'natural', text: 'Natural wood and stone', stylePoints: { rustic: 3, craftsman: 3, farmhouse: 2 } },
      { id: 'mixed', text: 'Mix of metal, glass, and wood', stylePoints: { modern: 3, industrial: 3, contemporary: 2 } },
      { id: 'textured', text: 'Rich fabrics and layered textures', stylePoints: { bohemian: 3, coastal: 2, traditional: 2 } },
      { id: 'refined', text: 'Marble, brass, and polished surfaces', stylePoints: { mediterranean: 3, transitional: 2, modern: 2 } },
    ],
  },
  {
    id: 'outdoor-preference',
    question: 'What\'s your ideal outdoor space?',
    options: [
      { id: 'entertaining', text: 'Sleek deck with outdoor kitchen', stylePoints: { modern: 3, contemporary: 3, minimalist: 2 } },
      { id: 'relaxing', text: 'Cozy patio with fire pit', stylePoints: { rustic: 3, farmhouse: 2, traditional: 2 } },
      { id: 'garden', text: 'Lush gardens and flower beds', stylePoints: { traditional: 3, coastal: 2, bohemian: 1 } },
      { id: 'minimal', text: 'Low-maintenance and structured', stylePoints: { minimalist: 3, modern: 2, contemporary: 2 } },
    ],
  },
  {
    id: 'priority',
    question: 'What\'s most important in your home design?',
    options: [
      { id: 'function', text: 'Functionality and practicality', stylePoints: { modern: 2, minimalist: 3, craftsman: 2 } },
      { id: 'comfort', text: 'Comfort and coziness', stylePoints: { farmhouse: 3, rustic: 2, coastal: 2 } },
      { id: 'style', text: 'Making a style statement', stylePoints: { contemporary: 3, industrial: 2, bohemian: 2 } },
      { id: 'value', text: 'Timeless value and appeal', stylePoints: { traditional: 3, craftsman: 2, transitional: 2 } },
    ],
  },
];

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

export function getStyleById(id: string): StyleData | undefined {
  return ALL_STYLES.find(s => s.id === id);
}

export function getStylesByCategory(category: StyleData['category']): StyleData[] {
  return ALL_STYLES.filter(s => s.category === category);
}

export function getStylesByAesthetic(aesthetic: StyleData['aesthetic']): StyleData[] {
  return ALL_STYLES.filter(s => s.aesthetic === aesthetic);
}

export function getFeaturedStyles(): StyleData[] {
  return ALL_STYLES.filter(s => s.featured);
}

export function getNewStyles(): StyleData[] {
  return ALL_STYLES.filter(s => s.new);
}

export function getCollectionStyles(collectionId: string): StyleData[] {
  const collection = STYLE_COLLECTIONS.find(c => c.id === collectionId);
  if (!collection) return [];
  return collection.styleIds.map(id => getStyleById(id)).filter(Boolean) as StyleData[];
}

export function calculateQuizResults(answers: Record<string, string>): StyleData[] {
  const scores: Record<string, number> = {};
  
  Object.entries(answers).forEach(([questionId, answerId]) => {
    const question = STYLE_QUIZ.find(q => q.id === questionId);
    if (!question) return;
    
    const option = question.options.find(o => o.id === answerId);
    if (!option) return;
    
    Object.entries(option.stylePoints).forEach(([aesthetic, points]) => {
      scores[aesthetic] = (scores[aesthetic] || 0) + points;
    });
  });
  
  const sortedAesthetics = Object.entries(scores)
    .sort((a, b) => b[1] - a[1])
    .map(([aesthetic]) => aesthetic);
  
  const topAesthetics = sortedAesthetics.slice(0, 3);
  const recommendedStyles = ALL_STYLES.filter(s => 
    topAesthetics.includes(s.aesthetic)
  ).sort((a, b) => b.popularityScore - a.popularityScore);
  
  return recommendedStyles.slice(0, 6);
}
