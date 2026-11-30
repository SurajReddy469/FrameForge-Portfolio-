const CATEGORY_IMAGES = {
  phones: [
    "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=700&q=80",
    "https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?auto=format&fit=crop&w=700&q=80",
    "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?auto=format&fit=crop&w=700&q=80",
    "https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=700&q=80"
  ],
  laptops: [
    "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=700&q=80",
    "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?auto=format&fit=crop&w=700&q=80",
    "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=700&q=80",
    "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=700&q=80"
  ],
  audio: [
    "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=700&q=80",
    "https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?auto=format&fit=crop&w=700&q=80",
    "https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=700&q=80",
    "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=700&q=80"
  ],
  tv: [
    "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=700&q=80",
    "https://images.unsplash.com/photo-1593784991095-a205069470b6?auto=format&fit=crop&w=700&q=80",
    "https://images.unsplash.com/photo-1574375927938-d5a98e8ffe85?auto=format&fit=crop&w=700&q=80"
  ],
  appliances: [
    "https://images.unsplash.com/photo-1585771724684-38269d6639fd?auto=format&fit=crop&w=700&q=80",
    "https://images.unsplash.com/photo-1558317374-067fb5f30001?auto=format&fit=crop&w=700&q=80",
    "https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=700&q=80"
  ],
  gaming: [
    "https://images.unsplash.com/photo-1606813907291-d86efa9b94db?auto=format&fit=crop&w=700&q=80",
    "https://images.unsplash.com/photo-1578303512597-81e6cc155b3e?auto=format&fit=crop&w=700&q=80",
    "https://images.unsplash.com/photo-1612287230202-1ff1d85d1bdf?auto=format&fit=crop&w=700&q=80"
  ]
};

const EXTRA_CATALOG_ROWS = [
  // Phones (9)
  ["iphone-16-plus", "Apple iPhone 16 Plus (128GB, Ultramarine)", "phones", "Apple", 79900, 89900, "🔥 FLASH DROP", "6.7\" Super Retina XDR, A18 Chip, 48MP Fusion Camera"],
  ["samsung-z-fold6", "Samsung Galaxy Z Fold6 5G (512GB, Silver Shadow)", "phones", "Samsung", 149999, 176999, "⚡ FOLDABLE PRO", "7.6\" Dynamic AMOLED 2X, Snapdragon 8 Gen 3, Galaxy AI"],
  ["pixel-9-pro-xl", "Google Pixel 9 Pro XL (256GB, Obsidian)", "phones", "Google", 109999, 124999, "📸 AI CAMERA", "6.8\" Super Actua LTPO, Tensor G4, Triple Pro Rear Camera"],
  ["xiaomi-14-ultra", "Xiaomi 14 Ultra Leica Edition (512GB, Black)", "phones", "Xiaomi", 89999, 109999, "📸 LEICA OPTICS", "1-inch Sony LYT-900 Sensor, 90W HyperCharge, WQHD+ AMOLED"],
  ["nothing-phone-3a-pro", "Nothing Phone (3a) Pro 5G (256GB, Grey)", "phones", "Nothing", 29999, 34999, "⚡ GLYPH DESIGN", "Periscope 3x Telephoto, 120Hz AMOLED, Nothing OS 3"],
  ["vivo-x200-pro", "Vivo X200 Pro 5G (512GB, Titanium Grey)", "phones", "Vivo", 86999, 99999, "📸 ZEISS 200MP", "200MP ZEISS APO Telephoto, Dimensity 9400, 6000mAh Battery"],
  ["motorola-razr-50-ultra", "Motorola Razr 50 Ultra (512GB, Midnight Blue)", "phones", "Motorola", 84999, 99999, "⚡ FLIP OLED", "4.0\" External pOLED, Snapdragon 8s Gen 3, Pantone Validated"],
  ["iqoo-13-5g", "iQOO 13 5G (16GB/512GB, Legend Edition)", "phones", "iQOO", 54999, 64999, "⚡ 144HZ ESPORTS", "Snapdragon 8 Elite, Q2 Supercomputing Chip, 120W FlashCharge"],
  ["samsung-s24-fe", "Samsung Galaxy S24 FE 5G (256GB, Graphite)", "phones", "Samsung", 49999, 65999, "🔥 VALUE FLAGSHIP", "6.7\" Dynamic AMOLED 2X, Galaxy AI, IP68 Protection"],

  // Laptops (9)
  ["macbook-pro-14-m4", "Apple MacBook Pro 14\" M4 Pro (24GB/1TB, Space Black)", "laptops", "Apple", 189900, 209900, "⚡ M4 PRO", "14.2\" Liquid Retina XDR, 12-Core CPU, 16-Core GPU"],
  ["lenovo-legion-pro-7i", "Lenovo Legion Pro 7i (Core i9-14900HX, RTX 4080, 32GB)", "laptops", "Lenovo", 234990, 289990, "🎮 RTX 4080", "16\" WQXGA 240Hz IPS, Coldfront Vapor Cooling, 1TB SSD"],
  ["hp-spectre-x360-14", "HP Spectre x360 14 OLED 2-in-1 (Core Ultra 7, 32GB)", "laptops", "HP", 144990, 169990, "💻 2-IN-1 OLED", "14\" 2.8K 120Hz OLED Touch, Tilt Pen Included, 1TB SSD"],
  ["asus-zenbook-s14", "ASUS Zenbook S 14 OLED (Core Ultra 7, 32GB/1TB)", "laptops", "ASUS", 129990, 149990, "✨ CERALUMINUM", "1.1cm Ultra-Slim Ceraluminum, 3K 120Hz Lumina OLED"],
  ["acer-predator-helios-16", "Acer Predator Helios Neo 16 (Core i7-14700HX, RTX 4060)", "laptops", "Acer", 119990, 149990, "🎮 165HZ GAMING", "16\" WQXGA 165Hz, 16GB DDR5, 1TB Gen4 NVMe"],
  ["msi-stealth-16-ai", "MSI Stealth 16 AI Studio (Core Ultra 9, RTX 4070)", "laptops", "MSI", 174990, 209990, "⚡ STUDIO RTX", "Magnesium-Aluminum Alloy, 240Hz QHD+, Per-Key RGB"],
  ["surface-laptop-7", "Microsoft Surface Laptop 7 Copilot+ PC (15\", 16GB/512GB)", "laptops", "Microsoft", 124990, 144990, "✨ COPILOT+ PC", "Snapdragon X Elite, 22-Hour Battery, PixelSense Touch"],
  ["lenovo-yoga-slim-7x", "Lenovo Yoga Slim 7x OLED (Snapdragon X Elite, 16GB/1TB)", "laptops", "Lenovo", 114990, 139990, "💻 3K OLED", "14.5\" 3K 90Hz PureSight OLED, Ultra-Quiet Thin & Light"],
  ["lg-gram-17-pro", "LG Gram 17 Pro (Core Ultra 7, 32GB/1TB, 1.35kg)", "laptops", "LG", 134990, 164990, "🪶 ULTRA LIGHT", "17\" WQXGA Anti-Glare, Dual Fan Cooling, 90Wh Battery"],

  // Audio (8)
  ["airpods-pro-2-usbc", "Apple AirPods Pro 2nd Gen (MagSafe USB-C)", "audio", "Apple", 20900, 24900, "🎧 BESTSELLER", "H2 Chip, Adaptive Audio, Conversation Awareness, IP54"],
  ["sennheiser-momentum-4", "Sennheiser Momentum 4 Wireless ANC (Copper Edition)", "audio", "Sennheiser", 24990, 34990, "🎧 60HR BATTERY", "42mm Audiophile Transducer, 60-Hour Battery, aptX Adaptive"],
  ["sonos-ace-anc", "Sonos Ace Spatial Audio Wireless Headphones (Soft White)", "audio", "Sonos", 34990, 39990, "🎧 TV AUDIO SWAP", "Lossless Spatial Audio, Dolby Atmos, 30-Hour Battery"],
  ["sony-wf-1000xm5", "Sony WF-1000XM5 Truly Wireless ANC Earbuds", "audio", "Sony", 19990, 24990, "🎧 HI-RES TWS", "Dynamic Driver X, LDAC Hi-Res, Multipoint Bluetooth"],
  ["jbl-bar-1000-dolby", "JBL Bar 1000 7.1.4 Channel True Dolby Atmos Soundbar", "audio", "JBL", 79990, 109990, "🔊 880W ATMOS", "Detachable Wireless Surround Speakers, 10\" Subwoofer"],
  ["marshall-stanmore-iii", "Marshall Stanmore III Bluetooth Home Speaker (Cream)", "audio", "Marshall", 34999, 41999, "🎸 ICONIC SOUND", "Wider Stereo Soundstage, Brass Controls, Bluetooth 5.2"],
  ["bose-soundlink-max", "Bose SoundLink Max Portable Waterproof Speaker", "audio", "Bose", 32900, 39900, "🔊 IP67 PARTY", "Deep Stereo Bass, 20-Hour Battery, USB-C Power Bank"],
  ["bowers-px7-s2e", "Bowers & Wilkins Px7 S2e Wireless ANC (Forest Green)", "audio", "B&W", 32990, 39990, "🎧 AUDIOPHILE", "24-Bit DSP, Custom 40mm Bio-Cellulose Drivers"],

  // TV (8)
  ["lg-g4-65-oled", "LG OLED evo G4 65\" 4K Gallery Design Smart TV", "tv", "LG", 229990, 299990, "📺 META OLED", "Brightness Booster Max, Alpha 11 AI 4K, One-Wall Design"],
  ["sony-bravia-9-65", "Sony BRAVIA 9 65\" Mini LED XR Backlight Master Drive", "tv", "Sony", 249990, 319990, "📺 FLAGSHIP MINI LED", "XR Backlight Master Drive, Acoustic Multi-Audio+, Google TV"],
  ["samsung-frame-55", "Samsung The Frame 55\" 4K Matte Art Mode QLED TV", "tv", "Samsung", 79990, 109990, "🖼️ ART MODE", "Matte Anti-Reflection Canvas, Slim Fit Wall Mount Included"],
  ["hisense-u7n-65", "Hisense 65U7N 65\" 4K 144Hz Mini-LED QLED Smart TV", "tv", "Hisense", 69990, 99990, "📺 144HZ MINI-LED", "512 Local Dimming Zones, Dolby Vision IQ, Built-in Woofer"],
  ["tcl-c855-65", "TCL C855 65\" 4K QD-Mini LED 144Hz Google TV", "tv", "TCL", 99990, 139990, "📺 3500 NITS", "1344 Dimming Zones, Onkyo 2.1.2Ch Dolby Atmos"],
  ["lg-c4-48-oled", "LG OLED evo C4 48\" 4K 144Hz Gaming OLED TV", "tv", "LG", 94990, 129990, "🎮 144HZ OLED", "0.1ms Response Time, G-Sync & FreeSync, 4x HDMI 2.1"],
  ["sony-bravia-7-55", "Sony BRAVIA 7 55\" 4K Mini LED Google TV", "tv", "Sony", 149990, 189990, "📺 XR MINI-LED", "XR Contrast Booster, Dolby Atmos, Studio Calibrated Modes"],
  ["xiaomi-x-pro-qled-55", "Xiaomi X Pro QLED 55\" 4K MagiQLED Google TV", "tv", "Xiaomi", 42999, 64999, "🔥 VALUE QLED", "DCI-P3 94% Color, 30W Dolby Audio, PatchWall+"],

  // Appliances (8)
  ["dyson-airwrap-id", "Dyson Airwrap i.d. Multi-Styler & Dryer (Ceramic Patina)", "appliances", "Dyson", 45900, 52900, "✨ BLUETOOTH STYLE", "App-Guided i.d. Curl Sequence, Coanda Airflow, 6 Attachments"],
  ["dyson-v15s-submarine", "Dyson V15s Detect Submarine Wet & Dry Vacuum", "appliances", "Dyson", 72900, 84900, "🏠 WET + DRY", "Submarine Wet Roller Head, Fluffy Optic Laser, 240AW"],
  ["lg-frontload-9kg", "LG 9kg 5-Star AI Direct Drive Front Load Washer", "appliances", "LG", 38990, 52990, "🏠 AI WASH", "Steam+ Allergy Care, 6-Motion DD Motor, ThinQ Wi-Fi"],
  ["samsung-bespoke-ai-fridge", "Samsung 653L Bespoke AI Side-by-Side Refrigerator", "appliances", "Samsung", 84990, 114990, "❄️ BESPOKE AI", "AI Energy Mode, Convertible 5-in-1, Twin Cooling Plus"],
  ["breville-barista-touch", "Breville Barista Touch Impress Espresso Machine", "appliances", "Breville", 109990, 129990, "☕ CAFE PRO", "ThermoJet 3-Sec Heat-Up, Assisted Tamping, Auto MilQ"],
  ["daikin-15t-inverter-ac", "Daikin 1.5 Ton 5-Star Dew Clean Inverter Split AC", "appliances", "Daikin", 43990, 58400, "❄️ 5-STAR AC", "Triple Display, PM2.5 Filter, Coanda Airflow"],
  ["philips-airfryer-xxl", "Philips Digital Connected Airfryer XXL (7.2L, RapidAir)", "appliances", "Philips", 14999, 21999, "🔥 16-IN-1 COOK", "NutriU App Connected, 90% Less Fat, Keep Warm Mode"],
  ["coway-airmega-250", "Coway AirMega 250 True HEPA Air Purifier", "appliances", "Coway", 24999, 34900, "🌿 TRUE HEPA", "Covers 930 sq.ft, Smart Auto Mode, Washable Pre-Filter"],

  // Gaming (8)
  ["ps5-pro-2tb", "Sony PlayStation 5 Pro Console (2TB SSD, Wi-Fi 7)", "gaming", "Sony", 69990, 79990, "🎮 PSSR 4K60", "Upgraded GPU Ray Tracing, 2TB Ultra-Fast SSD, DualSense"],
  ["xbox-series-x-galaxy", "Xbox Series X 2TB Galaxy Black Special Edition", "gaming", "Microsoft", 54990, 62990, "🎮 2TB EDITION", "True 4K 120FPS, Quick Resume, 2TB Custom NVMe SSD"],
  ["steam-deck-oled-1tb", "Valve Steam Deck OLED (1TB NVMe, Anti-Glare Glass)", "gaming", "Valve", 58990, 66990, "🎮 90HZ OLED", "7.4\" HDR OLED, 6nm AMD APU, Wi-Fi 6E, 50Wh Battery"],
  ["logitech-g-pro-x-2", "Logitech G Pro X Superlight 2 Lightspeed Mouse (White)", "gaming", "Logitech", 13495, 16995, "🖱️ 60G ESPORTS", "HERO 2 32K Sensor, Lightforce Hybrid Switches, 95h Battery"],
  ["razer-huntsman-v3-pro", "Razer Huntsman V3 Pro TKL Analog Optical Keyboard", "gaming", "Razer", 19999, 24999, "⌨️ RAPID TRIGGER", "Gen-2 Analog Optical Switches, Magnetic Leatherette Rest"],
  ["meta-quest-3-512", "Meta Quest 3 Mixed Reality Headset (512GB)", "gaming", "Meta", 52990, 61990, "🥽 MIXED REALITY", "4K+ Infinite Display, Snapdragon XR2 Gen 2, Touch Plus"],
  ["lg-ultragear-32-oled", "LG UltraGear 32\" 4K 240Hz Dual-Mode OLED Monitor", "gaming", "LG", 99990, 129990, "🖥️ 240HZ / 480HZ", "0.03ms GtG, Pixel Sound, Switch 4K@240Hz to FHD@480Hz"],
  ["sony-dualsense-edge", "Sony DualSense Edge Wireless Pro Controller", "gaming", "Sony", 16490, 18990, "🎮 PRO PADDLES", "Remappable Back Buttons, Replaceable Stick Modules, Case"]
];

const EXTRA_PRODUCTS = EXTRA_CATALOG_ROWS.map((row, idx) => {
  const [id, title, category, brand, flashPrice, mrp, badge, summary] = row;
  const imgs = CATEGORY_IMAGES[category] || CATEGORY_IMAGES.phones;
  const image = imgs[idx % imgs.length];
  const discountPercent = Math.round(((mrp - flashPrice) / mrp) * 100);
  const stockTotal = 18 + (idx % 5) * 6;
  const stockClaimed = stockTotal - (3 + (idx % 6));
  return {
    id,
    title,
    category,
    brand,
    image,
    gallery: [image],
    variants: [{ label: "Standard Edition", price: flashPrice, mrp }],
    flashPrice,
    mrp,
    discountPercent,
    rating: Number((4.7 + (idx % 3) * 0.1).toFixed(1)),
    reviewCount: 140 + idx * 19,
    stockTotal,
    stockClaimed,
    bankOffer: "₹2,500 Instant Discount with Estore Club Cards",
    emiText: `No Cost EMI from ₹${Math.round(flashPrice / 12).toLocaleString("en-IN")}/month`,
    badge,
    carePrice: flashPrice > 80000 ? 3499 : 1999,
    specs: {
      "Highlights": summary,
      "Brand": brand,
      "Delivery": "2-Hour Express in Metro Cities",
      "Warranty": `1 Year ${brand} Official Warranty`
    },
    inBox: `${title}, Power / Charge Cable, Quick Start Guide`,
    overview: `${summary}. Verified genuine ${brand} hardware with express dispatch and Estore Care+ eligibility.`,
    reviews: [
      { author: "Verified Buyer", city: "Mumbai", rating: 5, date: "Recently", comment: `Fast 2-hour delivery and genuine ${brand} build quality.` }
    ],
    active: true
  };
});
