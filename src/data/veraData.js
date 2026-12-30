export const FILM_ACTS = [
  {
    id: 'opening',
    navLabel: 'Opening',
    title: 'VeraVitalize',
    body: 'Cold-pressed Aloe Barbadensis skincare sealed in recyclable emerald glass.',
    bg: '#0a1711',
    light: false,
    align: 'left',
    progressStop: 0.0,
    facts: [
      { value: '2 hrs', label: 'Harvest to cold press' },
      { value: '350 ml', label: 'UV emerald glass jar' },
      { value: 'pH 5.2', label: 'Whole inner leaf fillet' },
    ],
    fallbackImage: '/renders/hero-cream.webp',
    fallbackAlt: 'VeraVitalize Restorative Cream frosted emerald glass jar on a frost mineral plinth',
    fallbackBg: '#eaefee',
  },
  {
    id: 'vessel',
    navLabel: 'Glass',
    title: 'Heavy emerald glass',
    body: 'Thick frosted walls shield active aloe polysaccharides from UV light and thermal drift, sealed beneath a precision matte torque cap.',
    bg: '#10241b',
    light: false,
    align: 'right',
    progressStop: 0.34,
    facts: [
      { value: '350 ml', label: 'Recyclable frosted vessel' },
      { value: '2 hours', label: 'Harvest-to-fill cold window' },
    ],
    fallbackImage: '/renders/duo-cream.webp',
    fallbackAlt: 'Sculptural close-up of the VeraVitalize 350 ml frosted emerald glass jar',
    fallbackBg: '#eaefee',
  },
  {
    id: 'core',
    navLabel: 'Inner Core',
    title: 'Pure inner fillet',
    body: 'Organic Aloe Barbadensis leaves are hand-cut and cold-stabilized within two hours of harvest. Whole inner gel, never reconstituted from powder.',
    bg: '#eef3ef',
    light: true,
    align: 'left',
    progressStop: 0.67,
    facts: [
      { value: 'pH 5.2', label: 'Skin-equilibrium barrier care' },
      { value: '100%', label: 'Cold-pressed inner leaf gel' },
    ],
    fallbackImage: '/renders/cream-open.webp',
    fallbackAlt: 'VeraVitalize Restorative Cream glass jar with the white cap lifted open',
    fallbackBg: '#101f18',
  },
  {
    id: 'duo',
    navLabel: 'The Duo',
    title: 'Two vessels, one ritual',
    body: 'Layer cooling Hydrating Gel first, then seal in lasting moisture with Restorative Cream.',
    bg: '#0d1e17',
    light: false,
    align: 'bottom',
    progressStop: 1.0,
    facts: [
      { value: '$68', label: 'Restorative Cream 350 ml' },
      { value: '$44', label: 'Hydrating Gel 150 ml' },
    ],
    fallbackImage: '/renders/studio-duo.webp',
    fallbackAlt: 'VeraVitalize Restorative Cream jar beside the Hydrating Gel botanical tube',
    fallbackBg: '#eaefee',
  },
];

export const PRODUCTS = {
  cream: {
    id: 'cream',
    name: 'Restorative Cream',
    spec: '350 ml',
    price: '$68',
    note: 'Cold-pressed Aloe Barbadensis and barrier lipids in heavy frosted emerald glass.',
    image: '/renders/duo-cream.webp',
    alt: 'VeraVitalize Restorative Cream frosted emerald glass jar',
    fieldBg: '#eaefee',
    actProgress: 0.0,
  },
  gel: {
    id: 'gel',
    name: 'Hydrating Gel',
    spec: '150 ml',
    price: '$44',
    note: 'Cooling pure aloe filtrate formulated for calm layering and post-sun recovery.',
    image: '/renders/duo-gel.webp',
    alt: 'VeraVitalize Hydrating Gel matte botanical tube',
    fieldBg: '#dee6e1',
    actProgress: 1.0,
  },
};

export const PRODUCT_LIST = [PRODUCTS.cream, PRODUCTS.gel];

export const CAPABILITIES = [
  {
    name: 'Cold-pressed inner fillet',
    detail:
      'Pressed directly from freshly cut Aloe Barbadensis leaves rather than dehydrated powder concentrates.',
  },
  {
    name: 'Barrier lipid pairing',
    detail:
      'Absorbs cleanly beneath hyaluronic serums, niacinamide, mineral sunscreen, and evening retinoids.',
  },
  {
    name: 'Adaptive pH equilibrium',
    detail:
      'Balanced near pH 5.2 to soothe redness after wind, sun exposure, or dry indoor heating.',
  },
  {
    name: 'Botanical purity',
    detail:
      'Vegan and cruelty-free, formulated without parabens, sulfates, synthetic dyes, or heavy perfume.',
  },
  {
    name: 'Recyclable glass vessels',
    detail:
      'Heavy reusable emerald jars and matte tubes shipped in plastic-free molded pulp mailers.',
  },
];

export const GALLERY_FRAMES = [
  {
    src: '/renders/aloe-rosette.webp',
    alt: 'Fresh Aloe Barbadensis leaf rosette catching morning moisture',
    label: 'Whole leaf harvest',
    wide: true,
  },
  {
    src: '/renders/duo-cream.webp',
    alt: 'Frosted emerald glass shoulders and matte white cap of Restorative Cream',
    label: 'Emerald glass finish',
  },
  {
    src: '/renders/aloe-slices.webp',
    alt: 'Cross-sections of freshly sliced Aloe Barbadensis inner gel fillet',
    label: 'Cold-cut inner fillet',
    lightFrame: true,
  },
  {
    src: '/renders/cream-open.webp',
    alt: 'Open jar rim and lifted seal cap of VeraVitalize Restorative Cream',
    label: 'Torque seal mechanics',
  },
  {
    src: '/renders/duo-gel.webp',
    alt: 'Matte botanical green tube of VeraVitalize Hydrating Gel',
    label: 'Hydrating Gel vessel',
  },
  {
    src: '/renders/studio-duo.webp',
    alt: 'VeraVitalize Restorative Cream jar beside the Hydrating Gel botanical tube',
    label: 'Complete daily ritual',
    full: true,
    containFrame: true,
  },
];

export const FORMULA_METRICS = [
  { value: '100%', label: 'Cold-pressed inner leaf fillet' },
  { value: '2 hrs', label: 'Harvest to cold stabilization' },
  { value: '5.2', label: 'Skin-equilibrium pH' },
  { value: '0%', label: 'Synthetic fragrance or dyes' },
];

export const KIT_PERKS = [
  {
    title: 'Two travel vessels',
    text: 'Paired 30 ml Restorative Cream and 20 ml Hydrating Gel for a full two-week trial.',
  },
  {
    title: 'Fresh batch dispatch',
    text: 'Poured from the current cold-pressed run and shipped within 48 business hours.',
  },
  {
    title: 'Full-size credit',
    text: 'Your $24 kit fee applies directly toward your first full-size Restorative Cream or Gel.',
  },
];
