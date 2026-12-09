const products = [
  {
    id: 'cabana-shirt',
    sku: 'MD-26-SH01',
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
    description: 'A roomy button-down woven in sun-washed yarn-dyed stripes with dropped shoulders and curved shirttails. Designed to breathe effortlessly from morning coffee to coastal evenings.',
    fabric: '100% Certified Normandy Flax Linen (165 gsm) · Enzyme Garment-Washed',
    origin: 'Flax spun in Normandy, France · Tailored in Guimarães, Portugal',
    craftHours: 'Cut & French-seamed over 3.5 atelier hours',
    sustainability: 'Rain-fed European Flax (zero artificial irrigation) · Oeko-Tex Standard 100 dyes · Plastic-free biodegradable corn-starch mailer.',
    stylingNote: 'Wear loosely tucked into The Linen Trouser with The Sunday Frames, or knot the front hem at the waist over tailored denim.',
    occasions: ['Coastal Travel', 'Work From Studio', 'Weekend Markets'],
    specs: [
      'Lustrous natural river-shell mother-of-pearl buttons',
      'Dropped shoulder seam with enclosed French seams throughout (zero exposed overlock)',
      'Back box pleat at crisp yoke for unrestricted shoulder movement',
      'Pre-washed with organic botanical enzymes so it arrives broken-in from day one'
    ],
    care: 'Relaxed fit with a generous dropped shoulder. Choose your usual size for intended studio drape, or size down for a cleaner frame. Machine wash cold on delicate cycle; line dry in shade.',
    model: 'Model is 5’9” / 175cm wearing size S in Pink Stripe.',
    measurements: {
      XS: { chest: '38 in', length: '26 in', shoulder: '17.5 in', sleeve: '22.5 in' },
      S:  { chest: '40 in', length: '27 in', shoulder: '18 in', sleeve: '23 in' },
      M:  { chest: '42 in', length: '27.5 in', shoulder: '18.5 in', sleeve: '23.5 in' },
      L:  { chest: '44 in', length: '28 in', shoulder: '19 in', sleeve: '24 in' },
      XL: { chest: '47 in', length: '28.5 in', shoulder: '19.8 in', sleeve: '24.5 in' }
    },
    reviews: [
      { author: 'Camille R.', location: 'Paris', stars: 5, date: 'May 14', fit: 'True to size', text: 'The sun-washed pink is subtle and chic. Looks incredible with wide-leg ecru trousers.' },
      { author: 'Sloane M.', location: 'New York', stars: 5, date: 'April 28', fit: 'Slightly relaxed', text: 'Effortless drape. Lightweight enough for hot afternoons without feeling sheer.' },
      { author: 'Anouk V.', location: 'Amsterdam', stars: 5, date: 'June 02', fit: 'True to size', text: 'The mother-of-pearl buttons and French seams show serious tailoring care.' }
    ]
  },
  {
    id: 'cherry-bag',
    sku: 'MD-26-BG02',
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
    description: 'Sculpted east-west shoulder baguette in glazed Tuscan calfskin with twin silver buckle straps and a hidden magnetic flap. Fits daily essentials without losing its sleek architectural line.',
    fabric: 'Full-Grain Spazzolato Italian Calfskin · Organic Cotton Twill Lining',
    origin: 'Hand-assembled by family-owned leather artisans in Florence, Italy',
    craftHours: '28 individual pattern cuts & hand-painted raw edges',
    sustainability: 'LWG Gold-Certified Tuscan tannery · 100% metal-free chrome-reduced glaze · Includes unbleached cotton dustbag.',
    stylingNote: 'Tuck neatly under the arm to add sculptural contrast against pale linen tailoring or dark indigo denim.',
    occasions: ['Aperitivo & Dinner', 'City Galleries', 'Date Night'],
    specs: [
      'Solid silver-tone palladium alloy buckles & concealed snap magnet',
      'Interior flat card slip pocket + embossed Muse Dept. leather crest',
      'Ergonomic arched strap weighted so it stays firmly on the shoulder',
      'Three coats of hand-applied tonal edge resin for crack resistance'
    ],
    care: 'Compact shoulder bag with mirror-gloss leather finish. Buff gently with a dry microfiber cloth after wear and store stuffed with acid-free tissue inside the cotton dustbag.',
    model: 'Strap drop: 9.5 in (24 cm). Fits iPhone 16 Pro Max, cardholder, sunglasses, and lipstick.',
    measurements: {
      'One size': { width: '10.2 in', height: '5.5 in', depth: '2.4 in', strapDrop: '9.5 in' }
    },
    reviews: [
      { author: 'Elena V.', location: 'Milan', stars: 5, date: 'June 02', fit: 'True to size', text: 'The shade of cherry is perfection. Adds an instant pop to any neutral outfit.' },
      { author: 'Maya K.', location: 'London', stars: 5, date: 'May 19', fit: 'True to size', text: 'Comfortable shoulder drop and high-gloss polish that looks triple the price.' },
      { author: 'Gisèle P.', location: 'Lyon', stars: 5, date: 'May 08', fit: 'True to size', text: 'The magnetic flap snaps shut cleanly and easily holds my large phone and keys.' }
    ]
  },
  {
    id: 'trench-coat',
    sku: 'MD-26-OW03',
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
    description: 'An architectural ankle-skimming trench coat crafted from tightly woven organic cotton gabardine. Finished with raglan sleeves, mottled horn buttons, and a generous self-tie belt for clean movement in wind or rain.',
    fabric: '295 gsm High-Twist Organic Cotton Gabardine · Bemberg Cupro Back Yoke Lining',
    origin: 'Gabardine twill woven in Como, Italy · Finished in Porto, Portugal',
    craftHours: '6.2 atelier hours · 42 top-stitched tailored panels',
    sustainability: 'GOTS-certified organic long-staple cotton · PFC-free botanical water-repellent coating · Zero synthetic polyester.',
    stylingNote: 'Cinched tightly over bare ankles and The Bow Flat, or worn open over The Johnny Collar Polo and Barrel Jeans.',
    occasions: ['Transitional Commute', 'Long-Haul Flights', 'Rainy Weekends'],
    specs: [
      'Genuine carved horn buttons & stitched leather belt buckle',
      'Two-piece raglan sleeves tailored to layer seamlessly over knitwear',
      'Deep angled welt pockets lined in warm brushed organic twill',
      'Buttoned throat latch and back walking vent for stride clearance'
    ],
    care: 'Longline relaxed drape. Spot clean rain spots with cool damp cloth; dry clean with green/eco hydrocarbons between seasons.',
    model: 'Model is 5’9” / 175cm wearing size S.',
    measurements: {
      XS: { chest: '41 in', length: '44 in', sleeve: '31 in', sweep: '54 in' },
      S:  { chest: '43 in', length: '45 in', sleeve: '31.5 in', sweep: '56 in' },
      M:  { chest: '45 in', length: '46 in', sleeve: '32 in', sweep: '58 in' },
      L:  { chest: '47 in', length: '47 in', sleeve: '32.5 in', sweep: '60 in' },
      XL: { chest: '50 in', length: '47.5 in', sleeve: '33 in', sweep: '63 in' }
    },
    reviews: [
      { author: 'Noémie L.', location: 'Paris', stars: 5, date: 'June 05', fit: 'True to size', text: 'Lightweight swing and proper architectural collar that actually stays up in a breeze.' },
      { author: 'Hannah M.', location: 'London', stars: 5, date: 'May 29', fit: 'True to size', text: 'Water beads straight off the Como gabardine. Feels crisp without being stiff.' }
    ]
  },
  {
    id: 'barrel-jean',
    sku: 'MD-26-DN04',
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
    description: 'Deep raw-indigo selvedge denim sculpted with an angled darted knee and clean ankle crop. Holds a crisp barrel volume while softening progressively to your posture over time.',
    fabric: '13.5 oz Unwashed Japanese Selvedge Organic Cotton Denim (Zero Elastane)',
    origin: 'Woven on Toyoda vintage shuttle looms in Okayama, Japan · Tailored in Barcelos, Portugal',
    craftHours: '2.8 atelier hours · Chain-stitched Union Special hems',
    sustainability: 'Zero-water ozone rinse finishes · 100% unblended cotton (fully recyclable) · Uncoated nickel-free antique brass hardware.',
    stylingNote: 'Contrast the rigid sculptural indigo leg against fine gauge ribbing like The Baby Tee or cropped knit vests.',
    occasions: ['Daily Studio Uniform', 'Weekend Travel', 'Casual Friday'],
    specs: [
      'Concealed five-button fly with branded antique brass rivets',
      'Curved outseam panels and tailored knee darts build permanent barrel shape',
      'Heavy ecru herringbone pocket bags that resist keys and phone wear',
      '27” ankle-skimming crop showcases loafers, socks, or ballet flats'
    ],
    care: 'Structured non-stretch waist; expect ~0.5” ease after three wears. Wash cold inside out infrequently and line dry away from radiators.',
    model: 'Model is 5’10” / 178cm wearing waist size 26.',
    measurements: {
      '24': { waist: '25 in', hip: '36 in', rise: '11.2 in', inseam: '26 in' },
      '26': { waist: '27 in', hip: '38 in', rise: '11.5 in', inseam: '26.5 in' },
      '28': { waist: '29 in', hip: '40 in', rise: '11.8 in', inseam: '27 in' },
      '30': { waist: '31 in', hip: '42 in', rise: '12.1 in', inseam: '27 in' },
      '32': { waist: '33 in', hip: '44 in', rise: '12.4 in', inseam: '27.5 in' },
      '34': { waist: '35 in', hip: '46 in', rise: '12.7 in', inseam: '27.5 in' }
    },
    reviews: [
      { author: 'Clara T.', location: 'Berlin', stars: 5, date: 'April 11', fit: 'True to size', text: 'The subtle curve in the leg gives these an instant architectural silhouette.' },
      { author: 'Jessica L.', location: 'Austin', stars: 4, date: 'March 29', fit: 'Runs slightly small', text: 'Rigid high rise sits snugly at the natural waist — size up if between waist sizes.' }
    ]
  },
  {
    id: 'baby-tee',
    sku: 'MD-26-TP05',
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
    description: 'A close-cut micro-rib crew tee dyed in warm butter cream. Cut with neat short cap sleeves and a high collar band that stays flat under blazers, trenches, and knit vests.',
    fabric: '230 gsm Combed Organic Pima Cotton (95%) & Spandex Recovery Rib (5%)',
    origin: 'Knitted & small-vat garment dyed in Porto, Portugal',
    craftHours: 'Single-needle bound neck collar for zero curl after laundering',
    sustainability: 'GOTS certified organic cotton · Closed-loop pigment bath recycles 85% process water.',
    stylingNote: 'Anchor with dark selvedge denim or knot The Riviera Silk Square at the collarbone for effortless warmth.',
    occasions: ['Layering Base', 'Hot Summer Days', 'Carry-On Packing'],
    specs: [
      'Compact 2x1 fine-gauge rib bounces back without elbow or hem bagging',
      'Substantial 230 gsm opacity — wears cleanly with zero sheerness',
      'Short sculpted cap sleeves proportioned for high-waist silhouettes',
      'Garment-washed pigment dye yields soft vintage butter tones'
    ],
    care: 'Snug contour fit with natural rib stretch; size up once for a relaxed skim. Cold wash inside mesh bag, dry flat.',
    model: 'Model is 5’8” wearing size S.',
    measurements: {
      XS: { chest: '31 in', length: '19.5 in', shoulder: '13.5 in' },
      S:  { chest: '33 in', length: '20 in', shoulder: '14 in' },
      M:  { chest: '35 in', length: '20.5 in', shoulder: '14.5 in' },
      L:  { chest: '37 in', length: '21 in', shoulder: '15 in' },
      XL: { chest: '40 in', length: '21.5 in', shoulder: '15.8 in' }
    },
    reviews: [
      { author: 'Chloé B.', location: 'Montreal', stars: 5, date: 'May 20', fit: 'True to size', text: 'The butter yellow is warm without leaning neon. Holds collar shape after five washes.' },
      { author: 'Hannah S.', location: 'San Francisco', stars: 5, date: 'May 04', fit: 'True to size', text: 'Zero see-through even in bright sunlight — thicker than any basic tee I own.' }
    ]
  },
  {
    id: 'sunday-sunglasses',
    sku: 'MD-26-EW06',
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
    description: 'Narrow early-90s oval frames hand-carved from translucent cherry bio-acetate with custom wire core temples and UV400 smoky mineral-tint lenses.',
    fabric: 'Mazzucchelli M49 Bio-Acetate (Wood-Pulp Cellulose) · CR-39 UV400 Lenses',
    origin: 'Hand-beveled & pinned in Oyonnax, Jura Valley, France',
    craftHours: '72-hour beechwood barrel tumbling for glassy luster',
    sustainability: '100% petroleum-free bio-plasticizer acetate · Includes recycled bonded-leather pebble case.',
    stylingNote: 'Pull back damp hair and wear alongside The Cabana Shirt and Cherry Baguette for cohesive weekend color.',
    occasions: ['Sunlit Patios', 'Coastal Driving', 'Festival & Holiday'],
    specs: [
      'Category 3 CR-39 optical-grade nylon lenses blocking 100% UVA/UVB rays',
      'Exposed stainless filigree temple wire core for lifetime adjustability',
      'German 5-barrel OBE tension hinges prevent temple looseness',
      'Prescription-ready frame groove if you wish to swap optical lenses later'
    ],
    care: 'Rinse dust gently with lukewarm water and dry using only the included woven microfiber cloth.',
    model: 'Frame width: 138mm · Lens width: 49mm · Bridge: 18mm · Temple: 142mm.',
    measurements: {
      'One size': { frameWidth: '138 mm', lensHeight: '38 mm', bridge: '18 mm', temple: '142 mm' }
    },
    reviews: [
      { author: 'Zoe N.', location: 'Sydney', stars: 5, date: 'May 16', fit: 'True to size', text: 'Translucent cherry glows in sunlight without feeling loud. Balanced weight on the nose bridge.' },
      { author: 'Diane F.', location: 'Geneva', stars: 5, date: 'April 22', fit: 'True to size', text: 'Real 5-barrel metal hinges at $48 feels unheard of. My favorite everyday pair.' }
    ]
  },
  {
    id: 'linen-trouser',
    sku: 'MD-26-TR07',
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
    description: 'High-waisted wide-leg trousers tailored from heavy 240 gsm Belgian flax linen that drapes cleanly like wool trousering while staying cool in high heat.',
    fabric: '240 gsm Heavyweight Masters of Linen® Belgian Flax · Undyed Natural Ecru',
    origin: 'Yarn woven in Kortrijk, Belgium · Sewn in Porto, Portugal',
    craftHours: '3.2 atelier hours · Blind-stitched 2” convertible hem',
    sustainability: 'Undyed ecru tone saves ~18L water per garment · Masters of Linen traceable European flax.',
    stylingNote: 'Balance the full-volume front pleats with slim fitted tops or tuck The Cabana Shirt asymmetrically on one side.',
    occasions: ['Long Lunches', 'Destination Weddings', 'Summer Office'],
    specs: [
      'Double forward knife pleats create clean vertical leg flow',
      'Half-lined from waist to mid-thigh in airy organic voile for complete opacity',
      'Internal herringbone tie waist lets you wear snug or low on the hip',
      'Extra 2-inch folded hem allowance lets your tailor adjust length up or down'
    ],
    care: 'Relaxed wide cut. Cold gentle wash; hang from waistband wet and steam lightly while slightly damp.',
    model: 'Model is 5’9” wearing size S (27” waist, 30.5” inseam).',
    measurements: {
      XS: { waist: '25 in', hip: '38 in', rise: '12 in', inseam: '30 in' },
      S:  { waist: '27 in', hip: '40 in', rise: '12.3 in', inseam: '30.5 in' },
      M:  { waist: '29 in', hip: '42 in', rise: '12.6 in', inseam: '31 in' },
      L:  { waist: '31 in', hip: '44 in', rise: '12.9 in', inseam: '31 in' },
      XL: { waist: '34 in', hip: '47 in', rise: '13.3 in', inseam: '31.5 in' }
    },
    reviews: [
      { author: 'Margaux D.', location: 'Nice', stars: 5, date: 'June 01', fit: 'True to size', text: 'The voile half-lining is genius — zero pocket show-through on warm cream linen.' },
      { author: 'Isabella R.', location: 'Madrid', stars: 5, date: 'May 18', fit: 'True to size', text: 'Weighty enough that the pleats fall cleanly all afternoon without ballooning.' }
    ]
  },
  {
    id: 'knit-vest',
    sku: 'MD-26-KN08',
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
    description: 'Textured openwork crochet button-front vest knit from recycled cotton and soft fine-micron merino. Designed to wear bare on the skin on hot days or layered smoothly over crisp poplin.',
    fabric: '70% GRS Recycled Combed Cotton · 30% Non-Mulesed Extrafine Merino Wool',
    origin: 'Slow-knitted on flatbed frames in Biella, Italy',
    craftHours: '4.1 knitting & hand-linking hours per piece',
    sustainability: 'Certified GRS mechanically recycled cotton paired with RWS traceable merino · Natural corozo seed buttons.',
    stylingNote: 'Fasten the top three buttons and leave the bottom unfastened over high-rise linen trousers or The Barrel Jean.',
    occasions: ['Gallery Openings', 'Transition Layering', 'Coastal Walks'],
    specs: [
      '7-gauge dimensional honeycomb openwork knit resists snagging',
      'Dyed matte tagua/corozo nut buttons carved for seamless tonal match',
      'Fully linked tubular placket never pulls or ripples between buttons',
      'Thermo-regulating blend breathable at 80°F and warm indoors'
    ],
    care: 'Hand wash in cold water with mild wool wash; press gently in a towel and dry flat—never hang knitwear.',
    model: 'Model is 5’9” wearing size S.',
    measurements: {
      XS: { chest: '34 in', length: '19 in', armhole: '8 in' },
      S:  { chest: '36 in', length: '19.5 in', armhole: '8.4 in' },
      M:  { chest: '38 in', length: '20 in', armhole: '8.8 in' },
      L:  { chest: '40 in', length: '20.5 in', armhole: '9.2 in' },
      XL: { chest: '43 in', length: '21 in', armhole: '9.6 in' }
    },
    reviews: [
      { author: 'Leah P.', location: 'London', stars: 5, date: 'May 27', fit: 'True to size', text: 'Subtle sage tone pairs cleanly with both ivory and indigo. Buttons feel solid.' },
      { author: 'Freya N.', location: 'Oslo', stars: 5, date: 'June 04', fit: 'True to size', text: 'Zero scratchiness worn directly on skin; breathes nicely even in humid weather.' }
    ]
  },
  {
    id: 'knit-polo',
    sku: 'MD-26-KN09',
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
    description: 'Fine 12-gauge knit short-sleeve polo featuring a structured buttonless open johnny collar and clean fashioned sleeves. Replaces an ordinary tee with tailored Italian Riviera polish.',
    fabric: '100% Extra-Long Staple Supima Organic Cotton (Double-Mercerized)',
    origin: 'Spun in Lombardy, Italy · Linked in Guimarães, Portugal',
    craftHours: 'Full-fashioned knit panels with zero cut waste',
    sustainability: 'Zero-waste full-fashioned knitting eliminates fabric offcuts by 100% · Organic low-impact indigo-navy dye.',
    stylingNote: 'Tuck smoothly into pleated trousers with The Market Raffia Tote or layer beneath The Gabardine Trench.',
    occasions: ['Smart Casual Office', 'Evening Cocktails', 'Weekend Flights'],
    specs: [
      'Interlock-reinforced open placket sits cleanly flat at the collarbone',
      'Full-fashioned raglan shoulder seams hug neatly with zero excess bulk',
      'Ribbed cuffs & hem engineered for effortless half-tuck or cropped sit',
      'Lustrous double-mercerized finish resists pilling through 50+ washes'
    ],
    care: 'Regular tailored cut. Turn inside out, cold wash gentle in a garment bag, dry flat on towel.',
    model: 'Model is 5’9” wearing size S.',
    measurements: {
      XS: { chest: '36 in', length: '21.5 in', sleeve: '9.5 in' },
      S:  { chest: '38 in', length: '22 in', sleeve: '10 in' },
      M:  { chest: '40 in', length: '22.5 in', sleeve: '10.5 in' },
      L:  { chest: '42 in', length: '23 in', sleeve: '11 in' },
      XL: { chest: '45 in', length: '23.5 in', sleeve: '11.5 in' }
    },
    reviews: [
      { author: 'Theo B.', location: 'Copenhagen', stars: 5, date: 'June 04', fit: 'True to size', text: 'Cleanest open collar neckline — makes even relaxed shorts look pulled together.' },
      { author: 'Marta C.', location: 'Milan', stars: 5, date: 'June 01', fit: 'True to size', text: 'Smooth mercerized cotton feels almost silk-like against skin.' }
    ]
  },
  {
    id: 'woven-tote',
    sku: 'MD-26-BG10',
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
    description: 'Hand-crocheted wild Madagascan raffia basket tote anchored by architectural flat bottom gussets and vegetable-tanned cognac leather shoulder straps. Sized for workdays and coast trips alike.',
    fabric: '100% Hand-Spun Natural Raffia Palm · Spanish Bridle Saddle Leather',
    origin: 'Braided by women’s craft cooperative in Madagascar · Trim finished in Ubrique, Spain',
    craftHours: '14 hours of hand plaiting per tote',
    sustainability: 'Sustainably pruned raffia palm shoots regenerate naturally each season · Vegetable-tanned chrome-free straps develop rich patina.',
    stylingNote: 'Loop The Riviera Silk Square around one cognac handle and carry alongside effortless cream linen.',
    occasions: ['Farmers Market', '16” Laptop Commute', 'Beach & Ferry Weekend'],
    specs: [
      'Fits 16” laptop, hardcover novel, cardigan, and daily essentials effortlessly',
      'Detachable internal heavy-canvas zipper pouch keeps keys & wallet hidden',
      'Double-riveted bridle leather base tabs keep the tote upright when set down',
      'Soft flexible plait won’t snag delicate silk or linen sleeves'
    ],
    care: 'Keep away from soaking rain; wipe cognac leather lightly with neutral balm once per season.',
    model: 'Width: 18 in · Height: 13 in · Base gusset: 6.5 in · Handle drop: 10.5 in.',
    measurements: {
      'One size': { width: '18 in', height: '13 in', depth: '6.5 in', handleDrop: '10.5 in' }
    },
    reviews: [
      { author: 'Sofia G.', location: 'Barcelona', stars: 5, date: 'May 30', fit: 'True to size', text: 'Structured enough to stand on its own when packing. My everyday summer work tote.' },
      { author: 'Emilie T.', location: 'Paris', stars: 5, date: 'May 24', fit: 'True to size', text: 'Raffia is smooth so it never pills linen shirts, and the zip pouch inside is essential.' }
    ]
  },
  {
    id: 'silk-scarf',
    sku: 'MD-26-AC11',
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
    description: 'Hand-rolled Como silk twill square featuring an original terracotta mosaic print. Sized at 65cm so it knots neatly at the throat, wraps sleekly around a low bun, or accents bag handles.',
    fabric: '16-Momme 100% Grade-6A Mulberry Silk Twill',
    origin: 'Screen-printed & hand-rolled in Como, Italy',
    craftHours: 'Each 2.6-meter border rolled & stitched entirely by hand',
    sustainability: 'AZO-free botanical pigment screen printing · Comes housed in keepsake acid-free gift envelope.',
    stylingNote: 'Tie tightly as a classic Riviera neckerchief over The Baby Tee, or weave cleanly through belt loops on denim.',
    occasions: ['Travel Styling', 'Gift Ready', 'Sun Protection'],
    specs: [
      'Diagonal twill weave gives structured body for crisp lasting knots',
      'Hand-rolled roulotté edges ensure delicate heirloom finish',
      'Original Muse Dept. archival tile artwork in terracotta, cream & navy ink',
      'Double-sided print penetration gives rich color depth on every fold'
    ],
    care: 'Dry clean only, or press carefully from reverse on low silk setting using an organza cloth.',
    model: 'Square dimensions: 25.5 in × 25.5 in (65 cm × 65 cm).',
    measurements: {
      'One size': { length: '25.5 in', width: '25.5 in', weight: '16 momme' }
    },
    reviews: [
      { author: 'Claire H.', location: 'Zurich', stars: 5, date: 'May 29', fit: 'True to size', text: 'Tied onto my Market Tote or knotted over the Baby Tee — elevates everything instantly.' },
      { author: 'Nadia P.', location: 'Boston', stars: 5, date: 'May 21', fit: 'True to size', text: 'Real hand-rolled edges from Como and gorgeous warm terracotta tones.' }
    ]
  },
  {
    id: 'ballet-flats',
    sku: 'MD-26-SH12',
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
    description: 'Supple French glove-leather ballet flat shaped on an almond rounded last with a fine cotton cord drawstring bow. Engineered with a memory-padded leather insole for effortless city mileage.',
    fabric: 'Drum-Dyed Spanish Napa Lambskin · Vegetal Cowhide Sacchetto Footbed',
    origin: 'Hand-lasted in family workshops in Elda / Alicante, Spain',
    craftHours: 'Sacchetto turned-seam construction for glove-like flex',
    sustainability: 'Chrome-free vegetable cowhide lining eliminates synthetic foam liners · Resoleable stacked leather heel tap.',
    stylingNote: 'Show off the neat rounded vamp and fine bow beneath the cropped hems of The Barrel Jean or crisp white poplin.',
    occasions: ['All-Day Walking', 'Travel Slip-On', 'Gallery & Studio'],
    specs: [
      '4mm multi-density Ortho-cork arch pad concealed beneath full leather insole',
      'Functional fine waxed cord runs cleanly inside collar to fine-tune heel fit',
      'Ultra-flexible stitched leather outsole with quiet rubber grip insert',
      'Zero break-in blister collar seam using supple folded lambskin binding'
    ],
    care: 'European sizing (see exact foot length chart). Wipe dry after rain; nourish once every two months with clear leather balm.',
    model: 'True to European size. Half sizes usually size up for widest toe comfort.',
    measurements: {
      '36': { eu: '36', us: '5.5 - 6', footLength: '23.0 cm' },
      '37': { eu: '37', us: '6.5', footLength: '23.7 cm' },
      '38': { eu: '38', us: '7 - 7.5', footLength: '24.3 cm' },
      '39': { eu: '39', us: '8 - 8.5', footLength: '25.0 cm' },
      '40': { eu: '40', us: '9', footLength: '25.7 cm' },
      '41': { eu: '41', us: '9.5 - 10', footLength: '26.3 cm' }
    },
    reviews: [
      { author: 'Beatrice M.', location: 'Rome', stars: 5, date: 'June 03', fit: 'True to size', text: 'Unbelievably comfortable right out of the box. The dainty bow stays flat.' },
      { author: 'Nathalie S.', location: 'Copenhagen', stars: 5, date: 'May 22', fit: 'True to size', text: 'Glove leather is butter-soft. Walked 12,000 steps on cobblestones with zero blisters.' }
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
