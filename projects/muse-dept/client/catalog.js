const products = [
  {
    id: 'cabana-shirt',
    name: 'The Cabana Shirt',
    price: 78,
    shade: 'Pink stripe',
    color: '#e2a9ae',
    img: 'assets/cabana-shirt.webp',
    gallery: [
      { src: 'assets/cabana-shirt.webp', label: 'Studio Look' },
      { src: 'assets/cabana-shirt-detail.jpg', label: 'Linen & Buttons' },
      { src: 'assets/cabana-shirt-sky.jpg', label: 'Sky Colorway' },
      { src: 'assets/campaign.webp', label: 'Weekend Edit' }
    ],
    variants: [
      { shade: 'Pink stripe', color: '#e2a9ae', img: 'assets/cabana-shirt.webp' },
      { shade: 'Sky stripe', color: '#9fbcd6', img: 'assets/cabana-shirt-sky.jpg' }
    ],
    category: 'clothing',
    type: 'Shirting',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    weekend: true,
    tag: 'New in',
    fitScore: 58,
    rating: 4.9,
    reviewCount: 34,
    description: 'A roomy button-down in sun-washed stripes. Wear it loose, tucked, or knotted at the waist.',
    fabric: '100% Certified Normandy Flax Linen · Garment-washed in small batches',
    origin: 'Woven in Northern France · Tailored in Guimarães, Portugal',
    specs: [
      'Natural mother-of-pearl buttons',
      'Dropped shoulder seam with French seams throughout',
      'Pre-washed with gentle organic enzymes for immediate softness',
      'Oeko-Tex Standard 100 certified dye'
    ],
    care: 'Relaxed fit with a dropped shoulder. Choose your usual size for the intended drape. Machine wash cold on delicate cycle and line dry in shade.',
    model: 'Model is 5’9” / 175cm wearing size S.',
    measurements: {
      XS: { chest: '38 in', length: '26 in', shoulder: '17.5 in' },
      S:  { chest: '40 in', length: '27 in', shoulder: '18 in' },
      M:  { chest: '42 in', length: '27.5 in', shoulder: '18.5 in' },
      L:  { chest: '44 in', length: '28 in', shoulder: '19 in' },
      XL: { chest: '47 in', length: '28.5 in', shoulder: '19.8 in' }
    },
    reviews: [
      { author: 'Camille R.', location: 'Paris', stars: 5, date: 'May 14', fit: 'True to size', text: 'The sun-washed pink is subtle and chic. Looks incredible with wide-leg ecru trousers.' },
      { author: 'Sloane M.', location: 'New York', stars: 5, date: 'April 28', fit: 'Slightly relaxed', text: 'Effortless drape. Lightweight enough for hot afternoons without feeling flimsy.' },
      { author: 'Anouk V.', location: 'Amsterdam', stars: 5, date: 'June 02', fit: 'True to size', text: 'The mother-of-pearl buttons and French seams show immense tailoring care.' }
    ]
  },
  {
    id: 'cherry-bag',
    name: 'The Baguette Bag',
    price: 64,
    shade: 'Cherry',
    color: '#9a2237',
    img: 'assets/cherry-bag.webp',
    gallery: [
      { src: 'assets/cherry-bag.webp', label: 'Cherry Gloss' },
      { src: 'assets/cherry-bag-espresso.jpg', label: 'Espresso Gloss' }
    ],
    variants: [
      { shade: 'Cherry', color: '#9a2237', img: 'assets/cherry-bag.webp' },
      { shade: 'Espresso', color: '#4a2d24', img: 'assets/cherry-bag-espresso.jpg' }
    ],
    category: 'accessories',
    type: 'Bags',
    sizes: ['One size'],
    weekend: true,
    fitScore: 50,
    rating: 5.0,
    reviewCount: 42,
    description: 'High-shine Italian leather, a curved shoulder strap, and just enough room for your daily essentials.',
    fabric: 'Smooth high-shine Italian calfskin leather · Organic cotton twill lining',
    origin: 'Crafted by heritage leather artisans in Florence, Italy',
    specs: [
      'Solid silver-tone palladium alloy hardware',
      'Magnetic snap flap closure with interior slip pocket',
      'Reinforced arched shoulder strap designed not to slip',
      'Hand-painted tonal edge finishing'
    ],
    care: 'Compact shoulder bag with silver-tone hardware. Wipe the glossy finish with a soft, microfiber cloth and store in the provided cotton dustbag.',
    model: 'Strap drop: 9.5 in. Fits iPhone 16 Pro Max, keys, lip gloss, and cardholder.',
    measurements: {
      'One size': { width: '10.2 in', height: '5.5 in', depth: '2.4 in' }
    },
    reviews: [
      { author: 'Elena V.', location: 'Milan', stars: 5, date: 'June 2', fit: 'True to size', text: 'The shade of cherry is perfection. Adds an instant pop to any neutral outfit.' },
      { author: 'Maya K.', location: 'London', stars: 5, date: 'May 19', fit: 'True to size', text: 'Comfortable shoulder drop and high-gloss polish that looks twice the price.' }
    ]
  },
  {
    id: 'trench-coat',
    name: 'The Gabardine Trench',
    price: 185,
    shade: 'Warm Sand',
    color: '#d6c8b2',
    img: 'assets/trench-coat.jpg',
    gallery: [
      { src: 'assets/trench-coat.jpg', label: 'Full Silhouette' }
    ],
    category: 'clothing',
    type: 'Outerwear',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    tag: 'New in',
    fitScore: 54,
    rating: 4.9,
    reviewCount: 16,
    description: 'Double-breasted water-repellent organic cotton gabardine with horn buttons and an effortless storm flap.',
    fabric: '100% Organic Twill-Woven Cotton Gabardine · Bemberg Cupro Half-Lining',
    origin: 'Milled in Como, Italy · Tailored in Porto, Portugal',
    specs: [
      'Natural mottled horn buttons & leather-wrapped belt buckle',
      'Raglan sleeves cut to layer comfortably over knitwear',
      'Deep welt pockets lined in brushed cotton',
      'PFC-free storm-proof organic finish'
    ],
    care: 'Relaxed longline drape. Spot clean or dry clean with eco-certified hydrocarbons.',
    model: 'Model is 5’9” wearing size S.',
    measurements: {
      XS: { chest: '41 in', length: '44 in', sleeve: '31 in' },
      S:  { chest: '43 in', length: '45 in', sleeve: '31.5 in' },
      M:  { chest: '45 in', length: '46 in', sleeve: '32 in' },
      L:  { chest: '47 in', length: '47 in', sleeve: '32.5 in' },
      XL: { chest: '50 in', length: '47.5 in', sleeve: '33 in' }
    },
    reviews: [
      { author: 'Noémie L.', location: 'Paris', stars: 5, date: 'June 05', fit: 'True to size', text: 'Lightweight swing and proper architectural collar. Worth every penny.' }
    ]
  },
  {
    id: 'barrel-jean',
    name: 'The Barrel Jean',
    price: 98,
    shade: 'Indigo',
    color: '#2f3947',
    img: 'assets/barrel-jean.webp',
    gallery: [
      { src: 'assets/barrel-jean.webp', label: 'Indigo Front' }
    ],
    category: 'clothing',
    type: 'Denim',
    sizes: ['24', '26', '28', '30', '32', '34'],
    fitScore: 44,
    rating: 4.8,
    reviewCount: 29,
    description: 'Deep indigo denim with a curved leg and a neat ankle crop. A little structure for your off-duty rotation.',
    fabric: '13.5 oz 100% GOTS Certified Organic Cotton Selvedge Denim',
    origin: 'Woven on vintage shuttle looms in Okayama, Japan · Cut and sewn in Portugal',
    specs: [
      'Genuine button fly with branded antique brass shanks',
      'Classic 5-pocket construction with bar-tack reinforcements',
      'Curved ergonomic outer seam creates an architectural silhouette',
      'Raw indigo dye aged with zero-water ozone washing'
    ],
    care: 'High waist with room through the thigh and a tapered leg. Sizes indicate waist in inches. Wash inside out on cold water and hang dry.',
    model: 'Model is 5’10” wearing size 26.',
    measurements: {
      '24': { waist: '25 in', hip: '36 in', inseam: '26 in' },
      '26': { waist: '27 in', hip: '38 in', inseam: '26.5 in' },
      '28': { waist: '29 in', hip: '40 in', inseam: '27 in' },
      '30': { waist: '31 in', hip: '42 in', inseam: '27 in' },
      '32': { waist: '33 in', hip: '44 in', inseam: '27.5 in' },
      '34': { waist: '35 in', hip: '46 in', inseam: '27.5 in' }
    },
    reviews: [
      { author: 'Clara T.', location: 'Berlin', stars: 5, date: 'April 11', fit: 'True to size', text: 'The subtle curve in the leg gives these a modern silhouette. True rigid denim.' },
      { author: 'Jessica L.', location: 'Austin', stars: 4, date: 'March 29', fit: 'Runs slightly small', text: 'High rise sits cleanly. Size up if you prefer a relaxed waist.' }
    ]
  },
  {
    id: 'baby-tee',
    name: 'The Baby Tee',
    price: 38,
    shade: 'Butter',
    color: '#e9d995',
    img: 'assets/baby-tee.webp',
    gallery: [
      { src: 'assets/baby-tee.webp', label: 'Butter Rib' }
    ],
    category: 'clothing',
    type: 'Tops',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    tag: 'New in',
    fitScore: 46,
    rating: 4.9,
    reviewCount: 51,
    description: 'A fitted ribbed tee in soft butter yellow. Short cap sleeves and a close crewneck keep the shape clean.',
    fabric: '95% Long-Staple Organic Cotton, 5% Elastane Micro-Rib',
    origin: 'Spun, knit, and dyed in Porto, Portugal',
    specs: [
      'Fine 2x1 micro-ribbing retains structure all day',
      'Reinforced ribbed crew neckline prevents sagging',
      'Clean baby-hem sleeves and bottom hemline',
      'Garment-dyed in small vats for a warm buttery hue'
    ],
    care: 'Close-fitting with a little stretch. Size up for a more relaxed fit. Machine wash cold with like colors.',
    model: 'Model is 5’8” wearing size S.',
    measurements: {
      XS: { chest: '31 in', length: '19.5 in' },
      S:  { chest: '33 in', length: '20 in' },
      M:  { chest: '35 in', length: '20.5 in' },
      L:  { chest: '37 in', length: '21 in' },
      XL: { chest: '40 in', length: '21.5 in' }
    },
    reviews: [
      { author: 'Chloé B.', location: 'Montreal', stars: 5, date: 'May 20', fit: 'True to size', text: 'The butter yellow is so warm and flattering. Ribbing holds its shape wash after wash.' }
    ]
  },
  {
    id: 'sunday-sunglasses',
    name: 'The Sunday Frames',
    price: 48,
    shade: 'Cherry',
    color: '#982e39',
    img: 'assets/sunday-sunglasses.webp',
    gallery: [
      { src: 'assets/sunday-sunglasses.webp', label: 'Cherry Acetate' },
      { src: 'assets/campaign.webp', label: 'Worn View' }
    ],
    category: 'accessories',
    type: 'Eyewear',
    sizes: ['One size'],
    weekend: true,
    fitScore: 50,
    rating: 5.0,
    reviewCount: 38,
    description: 'Slim oval frames with a cherry finish and smoky lenses. An easy finishing touch for the weekend.',
    fabric: 'Custom Mazzucchelli Bio-Acetate (100% plant-derived & biodegradable)',
    origin: 'Hand-assembled in the Jura Valley, France',
    specs: [
      '100% UV400 Category 3 smoky grey scratch-resistant lenses',
      'Durable 5-barrel OBE metal hinge system',
      'Hand-beveled frame edges for a sleek vintage profile',
      'Includes recycled leather protective case and microfiber cloth'
    ],
    care: 'One size with a slim oval silhouette. Clean lenses with a microfiber cloth.',
    model: 'Frame width: 138mm · Bridge: 18mm · Temple: 142mm.',
    measurements: {
      'One size': { frameWidth: '138 mm', lensHeight: '38 mm', temple: '142 mm' }
    },
    reviews: [
      { author: 'Zoe N.', location: 'Sydney', stars: 5, date: 'May 16', fit: 'True to size', text: 'Classic 90s silhouette with a rich cherry tint that feels super modern.' }
    ]
  },
  {
    id: 'linen-trouser',
    name: 'The Linen Trouser',
    price: 88,
    shade: 'Ecru',
    color: '#e7dfca',
    img: 'assets/linen-trouser.webp',
    gallery: [
      { src: 'assets/linen-trouser.webp', label: 'Ecru Tailoring' },
      { src: 'assets/campaign.webp', label: 'Paired Look' }
    ],
    category: 'clothing',
    type: 'Trousers',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    weekend: true,
    fitScore: 52,
    rating: 4.8,
    reviewCount: 22,
    description: 'Breezy wide-leg trousers with a high waist and soft front pleats. Designed for long, unhurried afternoons.',
    fabric: '100% Heavyweight European Flax Linen (240 gsm)',
    origin: 'Woven in Belgium · Tailored in small artisan ateliers in Porto',
    specs: [
      'Twin forward knife pleats create relaxed leg volume',
      'Hidden interior waist drawstring for a customized fit',
      'Side slash pockets and back welt pocket with horn button',
      'Pre-washed to eliminate post-purchase shrinking'
    ],
    care: 'High-rise waist with a long, relaxed leg. Machine wash gentle, hang dry.',
    model: 'Model is 5’9” wearing size S (waist 26”).',
    measurements: {
      XS: { waist: '25 in', hip: '38 in', inseam: '30 in' },
      S:  { waist: '27 in', hip: '40 in', inseam: '30.5 in' },
      M:  { waist: '29 in', hip: '42 in', inseam: '31 in' },
      L:  { waist: '31 in', hip: '44 in', inseam: '31 in' },
      XL: { waist: '34 in', hip: '47 in', inseam: '31.5 in' }
    },
    reviews: [
      { author: 'Margaux D.', location: 'Nice', stars: 5, date: 'June 01', fit: 'True to size', text: 'The ecru shade is gorgeous in person. Beautiful drape and breathable French linen.' }
    ]
  },
  {
    id: 'knit-vest',
    name: 'The Open Knit Vest',
    price: 68,
    shade: 'Sage',
    color: '#a0aa84',
    img: 'assets/knit-vest.webp',
    gallery: [
      { src: 'assets/knit-vest.webp', label: 'Sage Crochet' },
      { src: 'assets/knit-vest-oat.jpg', label: 'Raw Oat Option' }
    ],
    variants: [
      { shade: 'Sage', color: '#a0aa84', img: 'assets/knit-vest.webp' },
      { shade: 'Raw oat', color: '#e5dec9', img: 'assets/knit-vest-oat.jpg' }
    ],
    category: 'clothing',
    type: 'Knitwear',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    fitScore: 50,
    rating: 4.9,
    reviewCount: 19,
    description: 'An airy, button-front knit with a soft V-neck. Wear it solo or layer it over a favorite tee.',
    fabric: '70% Recycled Cotton, 30% Fine Merino Wool (Woolmark Certified)',
    origin: 'Knitted by multi-generational artisans in Biella, Italy',
    specs: [
      'Open textured crochet cable-stitch technique',
      'Natural corozo nut buttons dyed to match yarn',
      'Ribbed collar, armholes, and waist hem',
      'Breathable all-season thermo-regulating yarn'
    ],
    care: 'A relaxed fit with an open stitch. Hand wash cold and dry flat on a clean towel.',
    model: 'Model is 5’9” wearing size S.',
    measurements: {
      XS: { chest: '34 in', length: '19 in' },
      S:  { chest: '36 in', length: '19.5 in' },
      M:  { chest: '38 in', length: '20 in' },
      L:  { chest: '40 in', length: '20.5 in' },
      XL: { chest: '43 in', length: '21 in' }
    },
    reviews: [
      { author: 'Leah P.', location: 'London', stars: 5, date: 'May 27', fit: 'True to size', text: 'Subtle sage hue that pairs effortlessly with denim or ecru pants.' }
    ]
  },
  {
    id: 'knit-polo',
    name: 'The Johnny Collar Polo',
    price: 72,
    shade: 'Navy Ink',
    color: '#263042',
    img: 'assets/knit-polo.jpg',
    gallery: [
      { src: 'assets/knit-polo.jpg', label: 'Navy Ink Studio' }
    ],
    category: 'clothing',
    type: 'Knitwear',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    tag: 'New in',
    fitScore: 52,
    rating: 4.9,
    reviewCount: 14,
    description: 'Fine 12-gauge organic cotton knit with an open buttonless johnny collar and ribbed cuffs.',
    fabric: '100% Extra-Long Staple Supima Organic Cotton',
    origin: 'Full-fashioned knitwear from Guimarães, Portugal',
    specs: [
      'Open buttonless placket designed to lay flat at the collarbone',
      'Linked shoulder seams for zero bulk',
      'Midweight fine-gauge jersey suitable year-round'
    ],
    care: 'Regular relaxed cut. Machine wash cold in mesh bag, dry flat.',
    model: 'Model is 5’9” wearing size S.',
    measurements: {
      XS: { chest: '36 in', length: '21.5 in' },
      S:  { chest: '38 in', length: '22 in' },
      M:  { chest: '40 in', length: '22.5 in' },
      L:  { chest: '42 in', length: '23 in' },
      XL: { chest: '45 in', length: '23.5 in' }
    },
    reviews: [
      { author: 'Theo B.', location: 'Copenhagen', stars: 5, date: 'June 04', fit: 'True to size', text: 'Cleanest open collar line — looks tailored even with linen shorts.' }
    ]
  },
  {
    id: 'woven-tote',
    name: 'The Market Raffia Tote',
    price: 94,
    shade: 'Natural Straw',
    color: '#dcc9a3',
    img: 'assets/woven-tote.jpg',
    gallery: [
      { src: 'assets/woven-tote.jpg', label: 'Raffia & Calfskin' }
    ],
    category: 'accessories',
    type: 'Bags',
    sizes: ['One size'],
    weekend: true,
    tag: 'New in',
    fitScore: 50,
    rating: 4.9,
    reviewCount: 21,
    description: 'Handwoven Madagascan raffia paired with vegetable-tanned cognac saddle handles and a zipped canvas pouch.',
    fabric: '100% Wild-Harvested Raffia Palm · Full-Grain Vegetable-Tanned Leather',
    origin: 'Hand-braided in Madagascar · Finished with leather trim in Ubrique, Spain',
    specs: [
      'Fits a 16” laptop, towel, book, and market produce cleanly',
      'Removable organic cotton zip pouch anchored inside',
      'Reinforced double-stitched saddle handles'
    ],
    care: 'Keep dry; reshape gently if compressed during travel.',
    model: 'Width: 18 in · Height: 13 in · Handle drop: 10.5 in.',
    measurements: {
      'One size': { width: '18 in', height: '13 in', depth: '6.5 in' }
    },
    reviews: [
      { author: 'Sofia G.', location: 'Barcelona', stars: 5, date: 'May 30', fit: 'True to size', text: 'Structured enough to stand on its own. My everyday summer work tote.' }
    ]
  },
  {
    id: 'silk-scarf',
    name: 'The Riviera Silk Square',
    price: 52,
    shade: 'Terracotta Print',
    color: '#c86d51',
    img: 'assets/silk-scarf.jpg',
    gallery: [
      { src: 'assets/silk-scarf.jpg', label: 'Flatlay Detail' }
    ],
    category: 'accessories',
    type: 'Scarves',
    sizes: ['One size'],
    weekend: true,
    fitScore: 50,
    rating: 5.0,
    reviewCount: 18,
    description: 'Hand-rolled 16-momme Como silk twill square to tie at the neck, hair, or tote handle.',
    fabric: '100% Mulberry Silk Twill (16 momme) · Hand-Rolled Edges',
    origin: 'Printed & hand-finished in Como, Italy',
    specs: [
      '65cm × 65cm versatile bandana-plus square',
      'Rich matte-lustre silk twill resists creasing',
      'Original geometric Mediterranean tile motif'
    ],
    care: 'Steam gently or dry clean only.',
    model: 'Dimensions: 25.5 in × 25.5 in (65cm × 65cm).',
    measurements: {
      'One size': { length: '25.5 in', width: '25.5 in' }
    },
    reviews: [
      { author: 'Claire H.', location: 'Zurich', stars: 5, date: 'May 29', fit: 'True to size', text: 'Tied onto my Market Tote or knotted over the Baby Tee — elevates everything.' }
    ]
  },
  {
    id: 'ballet-flats',
    name: 'The Bow Flat',
    price: 84,
    shade: 'Black',
    color: '#34312e',
    img: 'assets/ballet-flats.webp',
    gallery: [
      { src: 'assets/ballet-flats.webp', label: 'Black Lambskin' }
    ],
    category: 'accessories',
    type: 'Shoes',
    sizes: ['36', '37', '38', '39', '40', '41'],
    fitScore: 48,
    rating: 5.0,
    reviewCount: 31,
    description: 'A soft rounded toe, a tiny bow, and a low profile. An understated finish for denim or easy tailoring.',
    fabric: 'Glove-tanned Napa Lambskin · Breathable cowhide footbed',
    origin: 'Hand-lasted in Alicante, Spain',
    specs: [
      'Ultra-flexible natural leather sole with rubber heel insert',
      'Cushioned memory-foam insole with arch contouring',
      'Adjustable cord bow tie allows fine-tuning across the instep',
      'Reinforced counter prevents heel slip without stiffness'
    ],
    care: 'European shoe sizing. Wipe gently with a dry microfiber cloth.',
    model: 'Fits true to size. If between sizes, take the next size up.',
    measurements: {
      '36': { eu: '36', us: '5.5 - 6', footLength: '23.0 cm' },
      '37': { eu: '37', us: '6.5', footLength: '23.7 cm' },
      '38': { eu: '38', us: '7 - 7.5', footLength: '24.3 cm' },
      '39': { eu: '39', us: '8 - 8.5', footLength: '25.0 cm' },
      '40': { eu: '40', us: '9', footLength: '25.7 cm' },
      '41': { eu: '41', us: '9.5 - 10', footLength: '26.3 cm' }
    },
    reviews: [
      { author: 'Beatrice M.', location: 'Rome', stars: 5, date: 'June 03', fit: 'True to size', text: 'Unbelievably comfortable right out of the box. The dainty bow is so timeless.' },
      { author: 'Nathalie S.', location: 'Copenhagen', stars: 5, date: 'May 22', fit: 'True to size', text: 'Glove leather is butter-soft. Zero blisters on cobblestones.' }
    ]
  }
];

const journalStories = [
  {
    id: 'story-1',
    issue: 'Issue 04',
    title: '72 Hours in Saint-Tropez: What We Packed',
    date: 'June 2026',
    author: 'Editorial Desk',
    readTime: '4 min read',
    intro: 'Striped linen, woven raffia, and sun-washed trousers. The art of traveling with six versatile pieces.',
    body: 'Traveling along the French Riviera requires clothing that transitions effortlessly from morning café au lait to sunset aperitivo. We packed The Cabana Shirt, The Linen Trouser, and The Baguette Bag in Cherry. The natural breathability of European flax linen keeps you cool under the Mediterranean sun while retaining tailored elegance.'
  },
  {
    id: 'story-2',
    issue: 'Issue 03',
    title: 'Slow Tailoring in Normandy: Our Flax Fields',
    date: 'May 2026',
    author: 'Workshop Dispatch',
    readTime: '5 min read',
    intro: 'Why certified Normandy flax produces the softest, most durable shirting linen in the world.',
    body: 'Flax requires no irrigation, no synthetic pesticides, and creates zero waste during harvest. We visited our generational mill in Normandy where the raw flax fibers are gently dew-retted and water-washed. The result is a tactile, breathing cloth that softens with every wash.'
  },
  {
    id: 'story-3',
    issue: 'Issue 02',
    title: 'The Low-Key Uniform for Off-Duty Days',
    date: 'April 2026',
    author: 'Creative Director',
    readTime: '3 min read',
    intro: 'Stripping away excess to build an effortless capsule rotation for life without rigid plans.',
    body: 'Dressing well shouldn’t demand effort. A roomy button-down worn loose over a ribbed butter-yellow tee, anchored by curved indigo denim or belted gabardine outerwear. When your wardrobe shares harmonious tones, every piece pairs without second-guessing.'
  }
];
