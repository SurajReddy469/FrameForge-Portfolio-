export const MARKET_CITIES = ['Hyderabad', 'Bengaluru', 'Mumbai', 'Goa', 'Delhi NCR', 'Pune'];
export const PROPERTY_TYPES = ['Penthouse', 'Villa', 'Apartment', 'House', 'Commercial'];

export const CITY_MARKET_GUIDES = [
  {
    city: 'Hyderabad',
    corridors: 'Hitec City, Jubilee Hills, Banjara Hills',
    avgRateSqFt: '₹11,400 / sq ft',
    yoyGrowth: '+14.2% YoY',
    rentalYield: '4.1%',
    highlight: 'Skyline triplexes & limestone villas anchored by Cyberabad tech corridors.',
    image: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=900&q=80'
  },
  {
    city: 'Bengaluru',
    corridors: 'Indiranagar, Lavelle Road, Sadashivanagar',
    avgRateSqFt: '₹15,800 / sq ft',
    yoyGrowth: '+11.6% YoY',
    rentalYield: '4.6%',
    highlight: 'Tree-lined heritage bungalows and boutique design lofts in central enclaves.',
    image: 'https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=900&q=80'
  },
  {
    city: 'Mumbai',
    corridors: 'Marine Drive, Worli Sea Face, Malabar Hill',
    avgRateSqFt: '₹44,200 / sq ft',
    yoyGrowth: '+9.8% YoY',
    rentalYield: '3.4%',
    highlight: 'Iconic sea-facing towers along the Coastal Road and Sea-Link corridor.',
    image: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=900&q=80'
  },
  {
    city: 'Goa',
    corridors: 'Candolim, Assagao, Reis Magos',
    avgRateSqFt: '₹18,500 / sq ft',
    yoyGrowth: '+16.4% YoY',
    rentalYield: '5.8%',
    highlight: 'Restored Indo-Portuguese courtyard estates with private plunge pools.',
    image: 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=900&q=80'
  },
  {
    city: 'Delhi NCR',
    corridors: 'DLF Phase 5, Golf Course Road, Cyber City',
    avgRateSqFt: '₹22,900 / sq ft',
    yoyGrowth: '+13.1% YoY',
    rentalYield: '3.9%',
    highlight: 'Fairway-facing executive estates and Grade-A boutique studio floorplates.',
    image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=900&q=80'
  },
  {
    city: 'Pune',
    corridors: 'Koregaon Park, Kalyani Nagar, Boat Club Road',
    avgRateSqFt: '₹12,600 / sq ft',
    yoyGrowth: '+10.5% YoY',
    rentalYield: '4.3%',
    highlight: 'Canopy-shaded duplexes and low-density boutique apartments.',
    image: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=900&q=80'
  }
];

export const CLIENT_STORIES = [
  {
    quote: 'UrbanNest had the RERA documents, carpet-to-super-area breakdown, and private twilight viewing arranged before we flew into Hyderabad.',
    client: 'Raghav & Shruti Deshmukh',
    acquisition: 'Purchased Penthouse · Hitec City, Hyderabad'
  },
  {
    quote: 'Comparing three luxury villas side by side and checking monthly EMI scenarios in real time helped our family close in ten days.',
    client: 'Nikhil Chatterjee',
    acquisition: 'Purchased Heritage House · Lavelle Road, Bengaluru'
  },
  {
    quote: 'Our leadership needed a furnished sea-facing residence and a 3,400 sq ft studio floorplate—both tours happened within 48 hours.',
    client: 'Ananya Oberoi',
    acquisition: 'Leased Residence & Commercial Studio · Mumbai & NCR'
  }
];

export const ACQUISITION_STEPS = [
  {
    step: '01',
    title: 'Shortlist & Compare',
    description: 'Filter residences by city, architecture typology, bedroom count, and compare up to three homes side by side on price per sq ft and amenities.'
  },
  {
    step: '02',
    title: 'Private Walkthrough',
    description: 'Book an in-person private viewing or live guided video tour directly with the assigned regional advisor.'
  },
  {
    step: '03',
    title: 'Title & RERA Dossier',
    description: 'Review verified floor area measurements, RERA registration details, maintenance schedules, and connectivity benchmarks.'
  },
  {
    step: '04',
    title: 'Financing & Handover',
    description: 'Model EMI, stamp duty, or lease deposits upfront and coordinate closing directly with your advisory desk.'
  }
];

export const DEFAULT_ADVISOR = {
  name: 'Aditya Vardhan',
  role: 'Principal Advisory Desk',
  phone: '+91 98490 41200',
  email: 'concierge@urbannest.in',
  rating: 4.9,
  closedDeals: 38,
  experience: '11 Years'
};

export const buildFallbackConnectivity = (city = 'Hyderabad') => {
  const byCity = {
    Hyderabad: [
      { category: 'Transit', name: 'Metro Rail Corridor', detail: '6 Mins Drive' },
      { category: 'Airport', name: 'Rajiv Gandhi Intl Airport', detail: '34 Mins via ORR' },
      { category: 'Healthcare', name: 'Apollo & AIG Medical Hubs', detail: '8 Mins Drive' },
      { category: 'Education', name: 'Oakridge & CHIREC Intl', detail: '12 Mins Drive' },
      { category: 'Business', name: 'HITEC & Financial District', detail: '10 Mins Drive' },
      { category: 'Parks', name: 'KBR National Park', detail: '7 Mins Drive' }
    ],
    Bengaluru: [
      { category: 'Transit', name: 'Namma Metro Purple Line', detail: '6 Mins Walk' },
      { category: 'Airport', name: 'Kempegowda Intl Airport', detail: '42 Mins Drive' },
      { category: 'Healthcare', name: 'Manipal & St. Martha Hospitals', detail: '8 Mins Drive' },
      { category: 'Education', name: 'Bishop Cotton & National Public', detail: '7 Mins Drive' },
      { category: 'Business', name: 'CBD & UB City Enclave', detail: '6 Mins Drive' },
      { category: 'Parks', name: 'Cubbon Park Greens', detail: '5 Mins Drive' }
    ],
    Mumbai: [
      { category: 'Transit', name: 'Aqua Line Metro & Coastal Rd', detail: '4 Mins Drive' },
      { category: 'Airport', name: 'CSMIA International Airport', detail: '28 Mins via Sea Link' },
      { category: 'Healthcare', name: 'PD Hinduja & Jaslok Care', detail: '8 Mins Drive' },
      { category: 'Education', name: 'Cathedral & Dhirubhai Intl', detail: '10 Mins Drive' },
      { category: 'Business', name: 'BKC & Nariman Point', detail: '12 Mins Drive' },
      { category: 'Lifestyle', name: 'Arabian Sea Promenade', detail: '2 Mins Walk' }
    ],
    Goa: [
      { category: 'Coastline', name: 'Arabian Sea Shoreline', detail: '5 Mins Walk' },
      { category: 'Airport', name: 'Manohar International (Mopa)', detail: "45 Mins Drive" },
      { category: 'Healthcare', name: 'Manipal Goa Medical Center', detail: '20 Mins Drive' },
      { category: 'Heritage', name: 'Aguada Heritage Quarter', detail: '6 Mins Drive' },
      { category: 'Dining', name: 'Assagao & Panjim Bistros', detail: '14 Mins Drive' },
      { category: 'Marina', name: 'Mandovi Yacht Pier', detail: '15 Mins Drive' }
    ],
    'Delhi NCR': [
      { category: 'Transit', name: 'Rapid Metro Corridor', detail: '4 Mins Drive' },
      { category: 'Airport', name: 'IGI Terminal 3 Airport', detail: '22 Mins via NH-48' },
      { category: 'Healthcare', name: 'Medanta & Fortis Memorial', detail: '11 Mins Drive' },
      { category: 'Education', name: 'Pathways & Shri Ram Intl', detail: '10 Mins Drive' },
      { category: 'Business', name: 'Cyber City & Horizon Center', detail: '6 Mins Drive' },
      { category: 'Club', name: 'Championship Golf Fairways', detail: '4 Mins Drive' }
    ],
    Pune: [
      { category: 'Transit', name: 'Pune Metro Corridor', detail: '8 Mins Drive' },
      { category: 'Airport', name: 'Pune International Airport', detail: '16 Mins Drive' },
      { category: 'Healthcare', name: 'Ruby Hall & Jehangir', detail: '9 Mins Drive' },
      { category: 'Education', name: 'Symbiosis & Bishop School', detail: '10 Mins Drive' },
      { category: 'Business', name: 'Kalyani Nagar & Magarpatta', detail: '12 Mins Drive' },
      { category: 'Parks', name: 'Osho Teerth Canopy Walk', detail: '4 Mins Walk' }
    ]
  };
  return byCity[city] || byCity.Hyderabad;
};
