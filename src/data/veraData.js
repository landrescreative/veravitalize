export const PRODUCTS = {
  cream: {
    id: 'cream',
    name: 'Restorative Cream',
    spec: '350 ml glass jar',
    note: 'Cold-pressed Aloe Barbadensis & barrier lipids',
    image: '/renders/duo-cream.webp',
    alt: 'Close sculptural render of the VeraVitalize Restorative Cream frosted emerald glass jar',
    modelPath: '/assets/models/cream.glb',
    fieldBg: '#e9efec',
  },
  gel: {
    id: 'gel',
    name: 'Hydrating Gel',
    spec: 'Bio-active aloe tube',
    note: 'Cooling pure aloe filtrate for post-sun & layering',
    image: '/renders/duo-gel.webp',
    alt: 'Close sculptural render of the VeraVitalize Hydrating Gel botanical tube',
    modelPath: '/assets/models/gel.glb',
    fieldBg: '#dde6e1',
  },
};

export const PRODUCT_LIST = [PRODUCTS.cream, PRODUCTS.gel];

export const PROCESS_ACTS = [
  {
    id: 'harvest',
    verb: 'HARVEST',
    tag: 'Two-hour cold window',
    image: '/renders/aloe-rosette.webp',
    alt: 'Macro view of fresh Aloe Barbadensis leaves holding morning dew drops',
    caption:
      'Certified organic Aloe Barbadensis leaves are cut by hand and kept whole until pressing begins.',
    bg: '#0f1f18',
    light: false,
  },
  {
    id: 'stabilize',
    verb: 'STABILIZE',
    tag: 'Pure inner fillet',
    image: '/renders/aloe-slices.webp',
    alt: 'Freshly sliced Aloe Vera cross-sections revealing translucent inner gel fillet',
    caption:
      'Inner gel fillets are cold-stabilized within two hours to retain active polysaccharides without powder reconstitution.',
    bg: '#ffffff',
    light: true,
  },
  {
    id: 'unseal',
    verb: 'UNSEAL',
    tag: 'Recyclable glass',
    image: '/renders/cream-open.webp',
    alt: 'VeraVitalize Restorative Cream glass jar with lid lifted against a dark botanical backdrop',
    caption:
      'Filled into thick emerald glass and matte caps designed to protect potency from heat and stray light.',
    bg: '#0c1813',
    light: false,
  },
];

export const CAPABILITIES = [
  {
    name: 'Cold-pressed aloe',
    detail:
      'Stabilized directly from fresh inner leaf fillets instead of dehydrated powder concentrates.',
  },
  {
    name: 'Active serum pairing',
    detail:
      'Layers cleanly beneath hyaluronic acid, niacinamide, and gentle evening retinoids.',
  },
  {
    name: 'Adaptive pH balance',
    detail:
      'Formulated near skin equilibrium to calm redness after wind, sun, or dry indoor air.',
  },
  {
    name: 'Clean formulation',
    detail:
      'Vegan and cruelty-free, with zero parabens, sulfates, synthetic dyes, or heavy fragrance.',
  },
  {
    name: 'Recyclable glass',
    detail:
      'Reusable heavy jar architecture packed in carbon-neutral mailers without loose plastic.',
  },
];

export const GALLERY_FRAMES = [
  {
    src: '/renders/aloe-rosette.webp',
    alt: 'Aloe Barbadensis leaf rosette with surface moisture',
    label: 'Leaf geometry',
  },
  {
    src: '/renders/duo-cream.webp',
    alt: 'Detail of the VeraVitalize 350 ml cream jar cap and frosted glass',
    label: 'Glass finish',
  },
  {
    src: '/renders/aloe-slices.webp',
    alt: 'Stacked cross-sections of fresh aloe fillet on white ground',
    label: 'Inner fillet',
    contain: true,
  },
  {
    src: '/renders/cream-open.webp',
    alt: 'Open glass rim and lifted cap of Restorative Cream',
    label: 'Seal mechanics',
  },
  {
    src: '/renders/duo-gel.webp',
    alt: 'Sculptural matte green tube of Hydrating Gel',
    label: 'Gel silhouette',
  },
  {
    src: '/renders/aloe-planters.webp',
    alt: 'Two hands raising ceramic planters holding mature aloe plants',
    label: 'Whole botanical',
  },
];

export const CLUB_BENEFITS = [
  {
    title: 'Discovery Duo sample',
    text: 'Conceptual travel set pairing Restorative Cream and Hydrating Gel.',
  },
  {
    title: 'Seasonal batch notes',
    text: 'Harvest logs, ingredient specs, and layering guides by email.',
  },
  {
    title: 'Zero online charge',
    text: 'This studio showcase records sample requests locally without payment.',
  },
];
