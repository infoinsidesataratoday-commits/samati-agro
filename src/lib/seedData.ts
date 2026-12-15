import type {
  JobListing,
  MediaAsset,
  NewsItem,
  PageContent,
  Product,
  ProductCategory,
  SeoConfig,
  WebsiteSettings,
} from './types';

export const ASSET_IMAGES = {
  heroFarmland: '/src/assets/images/samati_hero_farmland_1797322146223.jpg',
  coldStorage: '/src/assets/images/samati_cold_storage_facility_1797322149204.jpg',
  qualityLab: '/src/assets/images/samati_quality_lab_1797322148091.jpg',
  freshProduce: '/src/assets/images/samati_fresh_produce_1797322147408.jpg',
  grainsPulses: '/src/assets/images/samati_grains_pulses_1797322149622.jpg',
  sustainabilitySolar: '/src/assets/images/samati_sustainability_solar_1797322149814.jpg',
} as const;

export const DEFAULT_SETTINGS: WebsiteSettings = {
  id: 'global',
  siteName: 'SAMATI AGRO GROUP',
  tagline: 'Growing Today. Sustaining Tomorrow.',
  whatsappNumber: '+91 7447681326',
  contactEmail: 'info.samatiagro@gmail.com',
  exportEmail: 'info.samatiagro@gmail.com',
  headquartersNote: 'Ayodhya Colony, Agashivnagar, Malkapur, Karad 415539',
  defaultLanguage: 'en',
  enable3DHero: true,
};

export const DEFAULT_CATEGORIES: ProductCategory[] = [
  {
    id: 'fresh-fruits',
    slug: 'fresh-fruits',
    name: 'Fresh Fruits',
    description: 'Orchard-sourced table fruits graded and pre-cooled for domestic retail and export cold chains.',
    sortOrder: 1,
    imageUrl: ASSET_IMAGES.freshProduce,
  },
  {
    id: 'vegetables',
    slug: 'vegetables',
    name: 'Fresh Vegetables',
    description: 'Field-harvested vegetables sorted at regional collection hubs with lot-level traceability.',
    sortOrder: 2,
    imageUrl: ASSET_IMAGES.freshProduce,
  },
  {
    id: 'grains',
    slug: 'grains',
    name: 'Grains & Cereals',
    description: 'Cleaned, moisture-calibrated cereal grains bulk-packed for food processors and institutional buyers.',
    sortOrder: 3,
    imageUrl: ASSET_IMAGES.grainsPulses,
  },
  {
    id: 'pulses',
    slug: 'pulses',
    name: 'Pulses & Legumes',
    description: 'Sortex-cleaned lentils, chickpeas, and pulses standardized for consistent culinary and export quality.',
    sortOrder: 4,
    imageUrl: ASSET_IMAGES.grainsPulses,
  },
  {
    id: 'processed-foods',
    slug: 'processed-foods',
    name: 'Processed Foods',
    description: 'Value-added aseptic pulps, dehydrated ingredients, and shelf-stable agricultural food products.',
    sortOrder: 5,
    imageUrl: ASSET_IMAGES.coldStorage,
  },
  {
    id: 'agricultural-inputs',
    slug: 'agricultural-inputs',
    name: 'Agricultural Inputs',
    description: 'Soil nutrition, bio-amendments, and precision agronomy inputs supporting partner grower networks.',
    sortOrder: 6,
    imageUrl: ASSET_IMAGES.sustainabilitySolar,
  },
];

export const DEFAULT_PRODUCTS: Product[] = [
  {
    id: 'orchard-table-fruits',
    slug: 'orchard-table-fruits',
    name: 'Export-Grade Orchard Fruits',
    categoryId: 'fresh-fruits',
    categoryName: 'Fresh Fruits',
    shortDescription: 'Hand-picked orchard fruits pre-cooled within hours of harvest and packed in ventilated export cartons.',
    fullDescription:
      'Cultivated across partner orchards under guided agronomy protocols. Every harvest batch undergoes Brix, firmness, and residue screening before cold-chain dispatch. Specifications below are structured placeholders ready for verified SKU updates in Admin CMS.',
    originNote: '[Editable Origin Region — Configure in Admin CMS]',
    packagingOptions: ['4 kg Ventilated Carton', '9 kg Palletized Crate', 'Custom Buyer Private Label'],
    shelfLife: '[Verify per variety & transit temperature]',
    hsCodeNote: '[HS Code — Editable per Fruit Variety]',
    modelType: 'orchard_crate',
    accentColor: '#0F6845',
    imageUrl: ASSET_IMAGES.freshProduce,
    featured: true,
    status: 'published',
  },
  {
    id: 'seasonal-green-vegetables',
    slug: 'seasonal-green-vegetables',
    name: 'Traceable Fresh Vegetables',
    categoryId: 'vegetables',
    categoryName: 'Fresh Vegetables',
    shortDescription: 'Crisp field vegetables washed, optical-graded, and dispatched via temperature-managed packhouses.',
    fullDescription:
      'Procured directly from registered grower clusters to minimize post-harvest handling loss. Designed for modern retail chains, hospitality groups, and regional fresh produce importers.',
    originNote: '[Editable Sourcing Belt — Configure in Admin CMS]',
    packagingOptions: ['5 kg Food-Grade Crate', '10 kg Mesh / Carton', 'Retail Flow-Wrap Packs'],
    shelfLife: '[Verify per commodity & cold-chain profile]',
    hsCodeNote: '[HS Code — Editable per Vegetable SKU]',
    modelType: 'citrus_harvest',
    accentColor: '#1E7E4C',
    imageUrl: ASSET_IMAGES.freshProduce,
    featured: true,
    status: 'published',
  },
  {
    id: 'milled-cereal-grains',
    slug: 'milled-cereal-grains',
    name: 'Graded Cereal Grains',
    categoryId: 'grains',
    categoryName: 'Grains & Cereals',
    shortDescription: 'Moisture-tested, de-stoned cereal grains available in wholesale sacks and container-load lots.',
    fullDescription:
      'Cleaned through multi-stage gravity separation and moisture calibration to support domestic wholesale trade and international bulk commodity contracts.',
    originNote: '[Editable Procurement Zone — Configure in Admin CMS]',
    packagingOptions: ['25 kg Woven PP Bag', '50 kg Jute / PP Sack', '1,000 kg Jumbo Tote'],
    shelfLife: '[Verify per grain moisture spec]',
    hsCodeNote: '[HS Code — Editable per Grain Variety]',
    modelType: 'grain_silo',
    accentColor: '#C59B43',
    imageUrl: ASSET_IMAGES.grainsPulses,
    featured: true,
    status: 'published',
  },
  {
    id: 'sortex-pulses-lentils',
    slug: 'sortex-pulses-lentils',
    name: 'Sortex Cleaned Pulses & Lentils',
    categoryId: 'pulses',
    categoryName: 'Pulses & Legumes',
    shortDescription: 'Color-sorted pulses and split lentils meeting rigorous purity and foreign-matter tolerances.',
    fullDescription:
      'Processed in hygienic milling lines with lot-wise laboratory moisture and purity certification prior to domestic or export container stuffing.',
    originNote: '[Editable Pulses Belt — Configure in Admin CMS]',
    packagingOptions: ['1 kg / 5 kg Retail Pouches', '25 kg Export Bag', '50 kg Bulk Sack'],
    shelfLife: '[Verify per SKU]',
    hsCodeNote: '[HS Code — Editable per Pulse SKU]',
    modelType: 'grain_silo',
    accentColor: '#B88930',
    imageUrl: ASSET_IMAGES.grainsPulses,
    featured: false,
    status: 'published',
  },
  {
    id: 'aseptic-fruit-preparations',
    slug: 'aseptic-fruit-preparations',
    name: 'Processed Fruit Pulps & Botanicals',
    categoryId: 'processed-foods',
    categoryName: 'Processed Foods',
    shortDescription: 'Aseptically packed fruit purees, concentrates, and dehydrated botanical ingredients for food brands.',
    fullDescription:
      'Engineered for beverage formulators, dairy processors, and international food manufacturers seeking consistent Brix, acidity, and microbiological compliance.',
    originNote: '[Editable Processing Facility — Configure in Admin CMS]',
    packagingOptions: ['215 kg Aseptic Drum', '20 kg Bag-in-Box', 'Foodservice Tin / Pouch'],
    shelfLife: '[Verify per aseptic or frozen spec]',
    hsCodeNote: '[HS Code — Editable per Processed SKU]',
    modelType: 'botanical_pack',
    accentColor: '#0B462E',
    imageUrl: ASSET_IMAGES.coldStorage,
    featured: true,
    status: 'published',
  },
  {
    id: 'bio-soil-nutrition-inputs',
    slug: 'bio-soil-nutrition-inputs',
    name: 'Regenerative Soil & Crop Inputs',
    categoryId: 'agricultural-inputs',
    categoryName: 'Agricultural Inputs',
    shortDescription: 'Microbial soil conditioners and balanced crop nutrition inputs supporting resilient yields.',
    fullDescription:
      'Formulated to strengthen root-zone biology, optimize water retention, and help partner growers reduce synthetic input dependency over multi-season cycles.',
    originNote: '[Editable Formulation Unit — Configure in Admin CMS]',
    packagingOptions: ['5 L HDPE Canister', '25 kg Granular Bag', 'Bulk Agri-Dealer Pallet'],
    shelfLife: '[Verify per formulation label]',
    hsCodeNote: '[HS Code — Editable per Input SKU]',
    modelType: 'botanical_pack',
    accentColor: '#155E42',
    imageUrl: ASSET_IMAGES.sustainabilitySolar,
    featured: false,
    status: 'published',
  },
];

export const DEFAULT_NEWS: NewsItem[] = [
  {
    id: 'cms-news-infrastructure-placeholder',
    slug: 'integrated-cold-chain-expansion-notice',
    title: 'Integrated Packhouse & Cold-Chain Operations Overview',
    kind: 'news',
    excerpt:
      'Structured post-harvest grading, pre-cooling, and temperature-controlled logistics supporting fresh produce and processed foods.',
    content:
      'Samati Agro Group coordinates integrated collection centers, sorting lines, and temperature-managed storage to maintain freshness from farm clusters to domestic and export markets.',
    publishedDate: '',
    imageUrl: ASSET_IMAGES.coldStorage,
    status: 'published',
  },
  {
    id: 'cms-press-quality-placeholder',
    slug: 'food-safety-laboratory-protocol-brief',
    title: 'Farm-to-Port Quality & Traceability Standards',
    kind: 'press',
    excerpt:
      'Overview of our multi-stage sampling, laboratory inspection, and pre-shipment documentation workflow.',
    content:
      'Every lot undergoes structured quality checks covering moisture calibration, grading compliance, and residue screening before dispatch.',
    publishedDate: '',
    imageUrl: ASSET_IMAGES.qualityLab,
    status: 'published',
  },
  {
    id: 'cms-event-trade-expo-placeholder',
    slug: 'international-agri-trade-calendar',
    title: 'Domestic & International Trade Exhibitions',
    kind: 'event',
    excerpt:
      'Connect with our commercial and export teams at seasonal agricultural and food trade showcases.',
    content:
      'Reach out to our trade desk at info.samatiagro@gmail.com or +91 7447681326 to schedule buyer meetings or seasonal supply discussions.',
    publishedDate: '',
    imageUrl: ASSET_IMAGES.heroFarmland,
    status: 'published',
  },
];

export const DEFAULT_JOBS: JobListing[] = [
  {
    id: 'agronomy-field-officer',
    title: 'Field Agronomy & Grower Relations Specialist',
    department: 'Farmer Partnerships',
    locationNote: 'Satara, Maharashtra',
    employmentType: 'Full-Time',
    summary:
      'Coordinate crop advisory programs, soil sampling schedules, and harvest quality readiness across partner farming clusters.',
    requirements: [
      'Degree or diploma in Agriculture / Horticulture',
      'Experience working directly with grower networks',
      'Fluency in regional agricultural languages and reporting tools',
    ],
    status: 'published',
  },
  {
    id: 'qa-food-safety-analyst',
    title: 'Quality Assurance & Food Safety Analyst',
    department: 'Quality & Compliance',
    locationNote: 'Satara, Maharashtra',
    employmentType: 'Full-Time',
    summary:
      'Execute incoming raw produce grading, cold-room temperature audits, and pre-shipment inspection documentation.',
    requirements: [
      'Background in Food Science, Microbiology, or Quality Systems',
      'Working familiarity with HACCP and global GAP documentation',
      'Strong attention to batch traceability records',
    ],
    status: 'published',
  },
  {
    id: 'international-trade-intern',
    title: 'Agri-Export Operations Intern',
    department: 'Global Trade',
    locationNote: 'Satara, Maharashtra',
    employmentType: 'Internship',
    summary:
      'Support export documentation preparation, buyer enquiry coordination, and seasonal commodity supply scheduling.',
    requirements: [
      'Pursuing or completed degree in Agribusiness, International Trade, or Supply Chain',
      'Strong written communication and spreadsheet proficiency',
    ],
    status: 'published',
  },
];

export const DEFAULT_MEDIA: MediaAsset[] = [
  {
    id: 'media-farmland-sunrise',
    title: 'Terraced Agricultural Estates at Sunrise',
    mediaType: 'image',
    url: ASSET_IMAGES.heroFarmland,
    altText: 'Emerald green terraced agricultural hills under golden sunrise light',
    category: 'Farms',
    createdBy: 'System Baseline',
  },
  {
    id: 'media-packhouse-lines',
    title: 'Hygienic Sorting & Cold Storage Packhouse',
    mediaType: 'image',
    url: ASSET_IMAGES.coldStorage,
    altText: 'Clean stainless steel produce sorting conveyors inside cold storage facility',
    category: 'Infrastructure',
    createdBy: 'System Baseline',
  },
  {
    id: 'media-quality-laboratory',
    title: 'Food Safety & Analytical Testing Lab',
    mediaType: 'image',
    url: ASSET_IMAGES.qualityLab,
    altText: 'Agricultural quality technician inspecting grain and produce samples',
    category: 'Quality',
    createdBy: 'System Baseline',
  },
  {
    id: 'media-fresh-produce-crates',
    title: 'Export-Grade Orchard & Vegetable Harvest',
    mediaType: 'image',
    url: ASSET_IMAGES.freshProduce,
    altText: 'Fresh orchard fruits and crisp vegetables arranged in wooden harvest crates',
    category: 'Products',
    createdBy: 'System Baseline',
  },
  {
    id: 'media-grains-pulses',
    title: 'Sorted Cereal Grains & Pulses Showcase',
    mediaType: 'image',
    url: ASSET_IMAGES.grainsPulses,
    altText: 'Golden cereal grains and assorted pulses in woven sacks and ceramic bowls',
    category: 'Products',
    createdBy: 'System Baseline',
  },
  {
    id: 'media-solar-irrigation',
    title: 'Solar-Powered Irrigation & Water Conservation',
    mediaType: 'image',
    url: ASSET_IMAGES.sustainabilitySolar,
    altText: 'Agricultural estate with perimeter solar arrays and rainwater conservation pond',
    category: 'Sustainability',
    createdBy: 'System Baseline',
  },
];

export const DEFAULT_PAGES: PageContent[] = [
  {
    id: 'home',
    slug: 'home',
    title: 'Cultivating Trusted Agricultural Value Chains',
    subtitle: 'SAMATI AGRO GROUP · Growing Today. Sustaining Tomorrow.',
    heroDescription:
      'Connecting responsible farming communities with domestic retailers and international food buyers through integrated infrastructure, laboratory-verified quality, and transparent trade.',
    bodyText:
      'Note: All operational figures, addresses, leadership profiles, and certification numbers across this site are structured editable placeholders until verified Samati Agro Group records are published in the Admin CMS.',
    highlights: [
      'Integrated farm-to-market sourcing across fresh produce, grains, pulses, and processed foods',
      'Dedicated cold-chain handling and lot-level quality traceability',
      'Direct domestic wholesale and international import/export trade desk',
    ],
    updatedBy: 'System Baseline',
  },
  {
    id: 'about',
    slug: 'about',
    title: 'Rooted in Stewardship, Built for Global Trade',
    subtitle: 'About Samati Agro Group',
    heroDescription:
      'An international-standard agricultural enterprise uniting multiple agri-business verticals with grower-first accountability.',
    bodyText:
      'Headquartered in Karad, Maharashtra under the leadership of Chairperson Shri Shivam Sharad Chavan, SAMATI AGRO GROUP integrates grower partnerships, post-harvest handling, food processing, and domestic and international agricultural trade.',
    highlights: [
      'Vision: [Editable Vision Statement in Admin CMS]',
      'Mission: [Editable Mission Statement in Admin CMS]',
      'Core Values: Integrity, Traceability, Grower Prosperity, Environmental Stewardship',
    ],
    updatedBy: 'System Baseline',
  },
];

export const DEFAULT_SEO: SeoConfig[] = [
  {
    id: 'seo-home',
    route: '/',
    title: 'SAMATI AGRO GROUP — Growing Today. Sustaining Tomorrow.',
    description:
      'International agricultural enterprise spanning fresh produce, grains, pulses, food processing, agricultural inputs, and global agri-trade.',
    keywords: 'Samati Agro Group, agricultural exports, fresh produce, grains, pulses, food processing, cold chain',
    ogTitle: 'SAMATI AGRO GROUP — Growing Today. Sustaining Tomorrow.',
    ogDescription:
      'Cultivating trusted agricultural value chains connecting farmers, infrastructure, and global buyers.',
  },
  {
    id: 'seo-products',
    route: '/products',
    title: 'Products Catalog | SAMATI AGRO GROUP',
    description:
      'Explore export-grade fresh fruits, vegetables, cereal grains, pulses, processed foods, and agricultural inputs from Samati Agro Group.',
    keywords: 'agricultural products, fresh fruits export, grains pulses supplier, processed foods',
    ogTitle: 'Agricultural & Food Products | SAMATI AGRO GROUP',
    ogDescription: 'Browse traceable agricultural produce and processed food specifications.',
  },
  {
    id: 'seo-contact',
    route: '/contact',
    title: 'Contact & Trade Enquiries | SAMATI AGRO GROUP',
    description:
      'Connect with Samati Agro Group for domestic supply, international export enquiries, supplier onboarding, or farmer partnerships.',
    keywords: 'Samati Agro contact, export enquiry, agricultural supplier registration',
    ogTitle: 'Contact SAMATI AGRO GROUP',
    ogDescription: 'General, supplier, and international export enquiry desk.',
  },
];
