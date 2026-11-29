const products = [
  {
    id: 'cabana-shirt',
    name: 'The Cabana Shirt',
    price: 78,
    shade: 'Pink stripe',
    color: '#e2a9ae',
    category: 'clothing',
    type: 'Shirting',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    weekend: true,
    tag: 'New in',
    rating: 4.9,
    reviewCount: 34,
    description: 'A roomy button-down in sun-washed pink stripes. Wear it loose, tucked, or knotted at the waist.',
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
      { author: 'Camille R.', location: 'Paris', stars: 5, date: 'May 14', text: 'The sun-washed pink is subtle and chic. Looks incredible with wide-leg ecru trousers.' },
      { author: 'Sloane M.', location: 'New York', stars: 5, date: 'April 28', text: 'Effortless drape. Lightweight enough for hot afternoons without feeling flimsy.' },
      { author: 'Anouk V.', location: 'Amsterdam', stars: 5, date: 'June 02', text: 'The mother-of-pearl buttons and French seams show immense tailoring care.' }
    ]
  },
  {
    id: 'cherry-bag',
    name: 'The Baguette Bag',
    price: 64,
    shade: 'Cherry',
    color: '#9a2237',
    category: 'accessories',
    type: 'Bags',
    sizes: ['One size'],
    weekend: true,
    rating: 5.0,
    reviewCount: 42,
    description: 'Glossy cherry red, a curved shoulder strap, and just enough room for your daily essentials.',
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
      { author: 'Elena V.', location: 'Milan', stars: 5, date: 'June 2', text: 'The shade of cherry is perfection. Adds an instant pop to any neutral outfit.' },
      { author: 'Maya K.', location: 'London', stars: 5, date: 'May 19', text: 'Comfortable shoulder drop and high-gloss polish that looks twice the price.' },
      { author: 'Gisèle P.', location: 'Lyon', stars: 5, date: 'May 08', text: 'The magnetic closure snaps securely. Easily fits all daily essentials.' }
    ]
  },
  {
    id: 'barrel-jean',
    name: 'The Barrel Jean',
    price: 98,
    shade: 'Indigo',
    color: '#2f3947',
    category: 'clothing',
    type: 'Denim',
    sizes: ['24', '26', '28', '30', '32', '34'],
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
    care: 'High waist with room through the thigh and a tapered leg. Sizes indicate waist in inches. Wash inside out on cold water and hang dry to maintain raw color.',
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
      { author: 'Clara T.', location: 'Berlin', stars: 5, date: 'April 11', text: 'The subtle curve in the leg gives these a modern silhouette. True rigid denim with just enough give.' },
      { author: 'Jessica L.', location: 'Austin', stars: 4, date: 'March 29', text: 'High rise sits comfortably. Great with slim ballet flats.' }
    ]
  },
  {
    id: 'baby-tee',
    name: 'The Baby Tee',
    price: 38,
    shade: 'Butter',
    color: '#e9d995',
    category: 'clothing',
    type: 'Tops',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    tag: 'New in',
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
    care: 'Close-fitting with a little stretch. Size up for a more relaxed fit. Machine wash cold with like colors and reshape while damp.',
    model: 'Model is 5’8” wearing size S.',
    measurements: {
      XS: { chest: '31 in', length: '19.5 in' },
      S:  { chest: '33 in', length: '20 in' },
      M:  { chest: '35 in', length: '20.5 in' },
      L:  { chest: '37 in', length: '21 in' },
      XL: { chest: '40 in', length: '21.5 in' }
    },
    reviews: [
      { author: 'Chloé B.', location: 'Montreal', stars: 5, date: 'May 20', text: 'The butter yellow is so warm and flattering. Ribbing holds its shape wash after wash.' },
      { author: 'Hannah S.', location: 'San Francisco', stars: 5, date: 'May 04', text: 'Perfect cap sleeve length. Softest organic cotton feel.' }
    ]
  },
  {
    id: 'sunday-sunglasses',
    name: 'The Sunday Frames',
    price: 48,
    shade: 'Cherry',
    color: '#982e39',
    category: 'accessories',
    type: 'Eyewear',
    sizes: ['One size'],
    weekend: true,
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
    care: 'One size with a slim oval silhouette. Clean the lenses with a microfiber cloth and store in the hard case away from high heat.',
    model: 'Frame width: 138mm · Bridge: 18mm · Temple: 142mm.',
    measurements: {
      'One size': { frameWidth: '138 mm', lensHeight: '38 mm', temple: '142 mm' }
    },
    reviews: [
      { author: 'Zoe N.', location: 'Sydney', stars: 5, date: 'May 16', text: 'Classic 90s silhouette with a rich cherry tint that feels super modern.' },
      { author: 'Diane F.', location: 'Geneva', stars: 5, date: 'April 22', text: 'Sturdy bio-acetate feel. Lightweight enough to wear from sunrise to sunset.' }
    ]
  },
  {
    id: 'linen-trouser',
    name: 'The Linen Trouser',
    price: 88,
    shade: 'Ecru',
    color: '#e7dfca',
    category: 'clothing',
    type: 'Trousers',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    weekend: true,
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
    care: 'High-rise waist with a long, relaxed leg. Machine wash on a gentle cycle, shake gently, and hang to dry. Natural wrinkling is part of the linen character.',
    model: 'Model is 5’9” wearing size S (waist 26”).',
    measurements: {
      XS: { waist: '25 in', hip: '38 in', inseam: '30 in' },
      S:  { waist: '27 in', hip: '40 in', inseam: '30.5 in' },
      M:  { waist: '29 in', hip: '42 in', inseam: '31 in' },
      L:  { waist: '31 in', hip: '44 in', inseam: '31 in' },
      XL: { waist: '34 in', hip: '47 in', inseam: '31.5 in' }
    },
    reviews: [
      { author: 'Margaux D.', location: 'Nice', stars: 5, date: 'June 01', text: 'The ecru shade is gorgeous in person. Beautiful drape and breathable French linen.' },
      { author: 'Isabella R.', location: 'Madrid', stars: 5, date: 'May 18', text: 'The front pleats elevate these so they look smart with flats or heels.' }
    ]
  },
  {
    id: 'knit-vest',
    name: 'The Open Knit Vest',
    price: 68,
    shade: 'Sage',
    color: '#a0aa84',
    category: 'clothing',
    type: 'Knitwear',
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    rating: 4.9,
    reviewCount: 19,
    description: 'An airy, button-front knit with a soft V-neck. Wear it solo or layer it over a favorite tee.',
    fabric: '70% Recycled Cotton, 30% Fine Merino Wool (Woolmark Certified)',
    origin: 'Knitted by multi-generational artisans in Biella, Italy',
    specs: [
      'Open textured crochet cable-stitch technique',
      'Natural corozo nut buttons dyed to match sage yarn',
      'Ribbed collar, armholes, and waist hem',
      'Breathable all-season thermo-regulating yarn'
    ],
    care: 'A relaxed fit with an open stitch. Hand wash cold with wool detergent, reshape gently, and dry flat on a clean towel. Never wring or tumble dry.',
    model: 'Model is 5’9” wearing size S.',
    measurements: {
      XS: { chest: '34 in', length: '19 in' },
      S:  { chest: '36 in', length: '19.5 in' },
      M:  { chest: '38 in', length: '20 in' },
      L:  { chest: '40 in', length: '20.5 in' },
      XL: { chest: '43 in', length: '21 in' }
    },
    reviews: [
      { author: 'Leah P.', location: 'London', stars: 5, date: 'May 27', text: 'Subtle sage hue that pairs effortlessly with denim or ecru pants. The buttons are a lovely touch.' }
    ]
  },
  {
    id: 'ballet-flats',
    name: 'The Bow Flat',
    price: 84,
    shade: 'Black',
    color: '#34312e',
    category: 'accessories',
    type: 'Shoes',
    sizes: ['36', '37', '38', '39', '40', '41'],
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
    care: 'European shoe sizing. Wipe gently with a dry or lightly dampened microfiber cloth. Condition leather seasonally to preserve softness.',
    model: 'Fits true to size. If between sizes, we suggest taking the next size up.',
    measurements: {
      '36': { eu: '36', us: '5.5 - 6', footLength: '23.0 cm' },
      '37': { eu: '37', us: '6.5', footLength: '23.7 cm' },
      '38': { eu: '38', us: '7 - 7.5', footLength: '24.3 cm' },
      '39': { eu: '39', us: '8 - 8.5', footLength: '25.0 cm' },
      '40': { eu: '40', us: '9', footLength: '25.7 cm' },
      '41': { eu: '41', us: '9.5 - 10', footLength: '26.3 cm' }
    },
    reviews: [
      { author: 'Beatrice M.', location: 'Rome', stars: 5, date: 'June 03', text: 'Unbelievably comfortable right out of the box. The dainty bow is so timeless.' },
      { author: 'Nathalie S.', location: 'Copenhagen', stars: 5, date: 'May 22', text: 'Glove leather is butter-soft. Walked 12,000 steps on cobblestones with zero blister!' }
    ]
  }
];

// Editorial Journal Stories
const journalStories = [
  {
    id: 'story-1',
    issue: 'Issue 04',
    title: '72 Hours in Saint-Tropez: What We Packed',
    date: 'June 2026',
    author: 'Editorial Desk',
    readTime: '4 min read',
    intro: 'Striped linen, buttery ballet flats, and sun-washed trousers. The art of traveling with six versatile pieces.',
    body: 'Traveling along the French Riviera requires clothing that transitions effortlessly from morning café au lait to sunset aperitivo. We packed The Cabana Shirt, The Linen Trouser, and The Baguette Bag in Cherry. The natural breathability of European flax linen keeps you cool under the Mediterranean sun while retaining a tailored elegance.'
  },
  {
    id: 'story-2',
    issue: 'Issue 03',
    title: 'Slow Tailoring in Normandy: Our Flax Fields',
    date: 'May 2026',
    author: 'Workshop Dispatch',
    readTime: '5 min read',
    intro: 'Why certified Normandy flax produces the softest, most durable shirting linen in the world.',
    body: 'Flax requires no irrigation, no synthetic pesticides, and creates zero waste during harvest. We visited our generational mill in Normandy where the raw flax fibers are gently dew-retted and water-washed. The result is a tactile, breathing cloth that softens with every wash, engineered to outlast fleeting seasonal trends.'
  },
  {
    id: 'story-3',
    issue: 'Issue 02',
    title: 'The Low-Key Uniform for Off-Duty Days',
    date: 'April 2026',
    author: 'Creative Director',
    readTime: '3 min read',
    intro: 'Stripping away excess to build an effortless 8-piece rotation for life without rigid plans.',
    body: 'Dressing well shouldn’t demand effort. A roomy button-down worn loose over a ribbed butter-yellow tee, anchored by curved indigo denim. It is the uniform of ease. When your wardrobe is built around harmonious tones—sun-washed pink, butter yellow, sage, ecru, and deep indigo—every piece pairs with every other without second-guessing.'
  }
];
