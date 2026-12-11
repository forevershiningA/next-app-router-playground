export const cemeteryRequirementsPath = '/memorials/cemetery-requirements';
export const cemeteryReviewPath = '/contact#cemetery-review';

export type CemeteryDimensions = {
  // The designer stores whole millimetres. Round published maximums down.
  widthMm: number;
  heightMm: number;
  thicknessMm?: number;
  product: 'upright' | 'plaque' | 'bronze-plaque';
};

type CemeterySize = {
  label: string;
  value: string;
  dimensions?: CemeteryDimensions;
  presetId?: string;
};

type Cemetery = {
  id: string;
  name: string;
  location: string;
  sizes: CemeterySize[];
  details: string;
  source: string;
  sourceLabel: string;
};

export const cemeteryRegions: { id: string; name: string; cemeteries: Cemetery[] }[] = [
  {
    id: 'usa',
    name: 'United States',
    cemeteries: [
      {
        id: 'green-wood',
        name: 'The Green-Wood Cemetery',
        location: 'Brooklyn, New York',
        sizes: [
          {
            label: 'Lot 37830 · monolith maximum',
            presetId: 'lot-37830',
            value: '20″ wide × 24″ high × 10″ deep',
            dimensions: { widthMm: 508, heightMm: 609, thicknessMm: 254, product: 'upright' },
          },
          { label: 'Lot 44806 · square flush marker on select graves', value: '24″ × 24″ × 6″' },
        ],
        details: 'Article VII lists allowed memorials by lot. Single-grave requirements include a foundation and grey, pink or red granite. Etched photos and polished black granite are excluded in those areas. Cemetery management approves the proposed memorial.',
        source: 'https://www.green-wood.com/wp-content/uploads/2025/03/G-W_RulesRegulations.pdf#page=17',
        sourceLabel: 'Green-Wood rules, Article VII',
      },
      {
        id: 'arlington',
        name: 'Arlington National Cemetery',
        location: 'Arlington, Virginia',
        sizes: [{ label: 'New privately supplied markers', value: 'Unavailable' }],
        details: 'Arlington uses government-provided headstones and niche covers for new interments. The cemetery has separate instructions for additional inscriptions and care of existing private markers.',
        source: 'https://www.arlingtoncemetery.mil/Funerals/Scheduling/Headstones-and-Niche-Covers/Private-Headstone-Markers',
        sourceLabel: 'Arlington private marker policy',
      },
    ],
  },
  {
    id: 'canada',
    name: 'Canada',
    cemeteries: [
      {
        id: 'mount-pleasant',
        name: 'Mount Pleasant Cemetery',
        location: 'Toronto, Ontario',
        sizes: [
          {
            label: 'Adult grave marker maximum',
            presetId: 'adult-marker',
            value: '24″ × 18″ (609.6 × 457.2 mm)',
            dimensions: { widthMm: 609, heightMm: 457, product: 'plaque' },
          },
          {
            label: 'Child grave marker maximum',
            presetId: 'child-marker',
            value: '20″ × 12″ (508 × 304.8 mm)',
            dimensions: { widthMm: 508, heightMm: 304, product: 'plaque' },
          },
          {
            label: 'Infant grave marker maximum',
            presetId: 'infant-marker',
            value: '16″ × 10″ (406.4 × 254 mm)',
            dimensions: { widthMm: 406, heightMm: 254, product: 'plaque' },
          },
        ],
        details: 'These limits apply unless the interment rights contract specifies otherwise. Upright monuments have separate rules. Mount Pleasant Group requires approval of the marker layout and permission form before engraving, delivery or installation.',
        source: 'https://www.mountpleasantgroup.com/sites/default/files/documents/cemetery-by-laws_0.pdf#page=20',
        sourceLabel: 'Mount Pleasant Group by-laws, sections 4.26–4.28',
      },
      {
        id: 'mountain-view',
        name: 'Mountain View Cemetery',
        location: 'Vancouver, British Columbia',
        sizes: [
          { label: 'Flat marker options on the application form', value: '9″ × 12″, 12″ × 20″, 16″ × 28″ or 18″ × 30″' },
        ],
        details: 'Vancouver assigns the permitted size and material by site. The listed sizes are options on the form. The cemetery approves the marker for the specific plot and requires fees to be paid before delivery and installation.',
        source: 'https://vancouver.ca/files/cov/memorial-application-form-fillable.pdf',
        sourceLabel: 'City of Vancouver memorial application form',
      },
    ],
  },
  {
    id: 'australia',
    name: 'Australia',
    cemeteries: [
      {
        id: 'rookwood',
        name: 'Rookwood General Cemetery',
        location: 'Sydney, New South Wales',
        sizes: [
          { label: 'Heritage Lawn · included granite headstone', value: '450 × 600 × 75 mm' },
          { label: 'Heritage Lawn · included base', value: '915 × 250 × 100 mm' },
        ],
        details: 'These are published sizes for the predesigned Heritage Lawn package. Other sections have their own specifications. Metropolitan Memorial Parks requires approved stonemasons for work on its sites.',
        source: 'https://www.metropolitanmemorialparks.com.au/hubfs/CMS/Monumental%20Services/BE-FLY-FOR-Package_area-Heritage_Lawn.pdf',
        sourceLabel: 'Rookwood Heritage Lawn package specifications',
      },
      {
        id: 'springvale',
        name: 'Springvale Botanical Cemetery',
        location: 'Melbourne, Victoria',
        sizes: [
          {
            label: 'Standard bronze grave plaque catalogue size',
            presetId: 'standard-bronze',
            value: '380 × 280 mm',
            dimensions: { widthMm: 380, heightMm: 280, product: 'bronze-plaque' },
          },
          {
            label: 'Classic bronze design plaque catalogue size',
            presetId: 'classic-bronze',
            value: '560 × 305 mm',
            dimensions: { widthMm: 560, heightMm: 305, product: 'bronze-plaque' },
          },
        ],
        details: 'These are catalogue options. Southern Metropolitan Cemeteries Trust requires a permit for permanent memorials and checks the design against the dimensions and safety requirements of the relevant area.',
        source: 'https://assets.smct.org.au/assets/SMCT_FeesList_FY27_SBC_20102026.pdf#page=2',
        sourceLabel: 'Springvale FY27 plaque sizes',
      },
    ],
  },
];
