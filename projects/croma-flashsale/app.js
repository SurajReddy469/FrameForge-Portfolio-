// Estore - High-Fidelity Live Retail Storefront Engine

let PRODUCTS_DATA = [
  {
    id: "macbook-air-m3",
    title: "Apple MacBook Air 15\" (M3 Chip, Liquid Retina Display) - Starlight",
    category: "laptops",
    brand: "Apple",
    image: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=700&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=700&q=80",
      "https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?auto=format&fit=crop&w=700&q=80",
      "https://images.unsplash.com/photo-1541807084-5c52b6b3adef?auto=format&fit=crop&w=700&q=80"
    ],
    variants: [
      { name: "16GB RAM / 512GB SSD", price: 119990, mrp: 154900 },
      { name: "24GB RAM / 1TB SSD", price: 154990, mrp: 194900 }
    ],
    colors: ["Starlight", "Midnight", "Space Gray", "Silver"],
    flashPrice: 119990,
    mrp: 154900,
    discountPercent: 23,
    rating: 4.9,
    reviewCount: 842,
    stockTotal: 50,
    stockClaimed: 44,
    bankOffer: "₹5,000 Instant Discount with HDFC / ICICI Credit Cards",
    emiText: "No Cost EMI from ₹9,999/month",
    badge: "⚡ TOP FLASH PICK",
    carePrice: 3499,
    specs: {
      "Processor": "Apple M3 8-Core CPU / 10-Core GPU",
      "RAM": "16GB Unified High-Speed Memory",
      "Storage": "512GB High-Speed NVMe SSD",
      "Display": "15.3-inch Liquid Retina with True Tone (500 nits)",
      "Battery Life": "Up to 18 Hours video playback",
      "Weight": "1.51 kg Ultra-portable",
      "Warranty": "1 Year Official Apple Brand Warranty"
    },
    inBox: "15\" MacBook Air, 35W Dual USB-C Port Power Adapter, USB-C to MagSafe 3 Cable (2m)",
    overview: "Incredible speed, fanless silent architecture, and stunning 15-inch Liquid Retina display powered by next-gen 3nm Apple M3 silicon with hardware-accelerated ray tracing.",
    reviews: [
      { author: "Aditya V.", city: "Mumbai", rating: 5, date: "2 days ago", comment: "Upgraded from an older Intel MacBook. The battery life on M3 is unbelievable—easily gives me 16 hours of coding and multitasking!" },
      { author: "Siddharth N.", city: "Bengaluru", rating: 5, date: "1 week ago", comment: "Fast 2-hour express delivery by Estore. Pristine sealed unit with valid AppleCare warranty registered." }
    ]
  },
  {
    id: "iphone-16-pro",
    title: "Apple iPhone 16 Pro (256GB, Desert Titanium)",
    category: "phones",
    brand: "Apple",
    image: "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=700&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=700&q=80",
      "https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?auto=format&fit=crop&w=700&q=80"
    ],
    variants: [
      { name: "128GB", price: 119900, mrp: 134900 },
      { name: "256GB", price: 129900, mrp: 144900 },
      { name: "512GB", price: 149900, mrp: 169900 }
    ],
    colors: ["Desert Titanium", "Natural Titanium", "White Titanium", "Black Titanium"],
    flashPrice: 129900,
    mrp: 144900,
    discountPercent: 10,
    rating: 4.9,
    reviewCount: 1420,
    stockTotal: 40,
    stockClaimed: 36,
    bankOffer: "Flat ₹4,000 Cashback on Estore Club & HDFC Cards",
    emiText: "Standard EMI from ₹6,290/month",
    badge: "🔥 HOT SELLER",
    carePrice: 2999,
    specs: {
      "Chipset": "Apple A18 Pro Bionic (3nm architecture)",
      "Display": "6.3-inch Super Retina XDR ProMotion 120Hz",
      "Camera": "48MP Fusion + 48MP Ultra-Wide + 5x Telephoto",
      "Chassis": "Grade 5 Desert Titanium with Camera Control button",
      "OS": "iOS 18 with Apple Intelligence",
      "Warranty": "1 Year Brand Warranty"
    },
    inBox: "iPhone 16 Pro, USB-C Charge Cable (1m), Documentation",
    overview: "Engineered with Grade 5 titanium, physical camera control sensor, 4K 120fps Dolby Vision recording, and groundbreaking A18 Pro silicon.",
    reviews: [
      { author: "Kavya R.", city: "Delhi", rating: 5, date: "3 days ago", comment: "Desert Titanium looks royal in person. The dedicated camera button makes street photography effortless." }
    ]
  },
  {
    id: "samsung-s24-ultra",
    title: "Samsung Galaxy S24 Ultra 5G (Titanium Gray, 12GB RAM, 512GB Storage)",
    category: "phones",
    brand: "Samsung",
    image: "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?auto=format&fit=crop&w=700&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?auto=format&fit=crop&w=700&q=80"
    ],
    variants: [
      { name: "256GB / 12GB RAM", price: 99999, mrp: 129999 },
      { name: "512GB / 12GB RAM", price: 109999, mrp: 144999 }
    ],
    colors: ["Titanium Gray", "Titanium Black", "Titanium Violet", "Titanium Yellow"],
    flashPrice: 109999,
    mrp: 144999,
    discountPercent: 24,
    rating: 4.8,
    reviewCount: 965,
    stockTotal: 30,
    stockClaimed: 26,
    bankOffer: "₹6,000 Instant Bank Rebate on ICICI Cards",
    emiText: "No Cost EMI from ₹9,166/month",
    badge: "⚡ 24% SAVINGS",
    carePrice: 2499,
    specs: {
      "Processor": "Snapdragon 8 Gen 3 for Galaxy (4nm)",
      "Display": "6.8-inch Dynamic AMOLED 2X Flat 120Hz (2600 nits)",
      "Cameras": "200MP Main + 50MP Periscope (5x) + 12MP Ultra-wide",
      "S-Pen": "Integrated Bluetooth S-Pen stylus included",
      "Battery": "5,000 mAh with 45W Fast Charging",
      "Warranty": "1 Year Manufacturer Warranty"
    },
    inBox: "Galaxy S24 Ultra, S-Pen, Data Cable (Type C to C), Ejection Pin",
    overview: "The pinnacle of Android engineering featuring Galaxy AI, quad-camera optical zoom, titanium perimeter, and embedded S-Pen.",
    reviews: [
      { author: "Rahul M.", city: "Hyderabad", rating: 5, date: "Yesterday", comment: "The anti-reflective flat display is a game-changer under harsh sunlight. Battery lasts 1.5 days easily." }
    ]
  },
  {
    id: "sony-wh1000xm5",
    title: "Sony WH-1000XM5 Wireless Active Noise Cancelling Headphones - Silver",
    category: "audio",
    brand: "Sony",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=700&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=700&q=80"
    ],
    variants: [
      { name: "Standard ANC Edition", price: 24990, mrp: 34990 }
    ],
    colors: ["Silver", "Black", "Midnight Blue"],
    flashPrice: 24990,
    mrp: 34990,
    discountPercent: 29,
    rating: 4.8,
    reviewCount: 2310,
    stockTotal: 60,
    stockClaimed: 54,
    bankOffer: "Flat ₹2,500 Off with Any Credit Card",
    emiText: "No Cost EMI from ₹2,083/month",
    badge: "🎧 AUDIOPHILE DEAL",
    carePrice: 999,
    specs: {
      "Noise Cancellation": "Dual Processors with 8 Microphones Auto NC Optimizer",
      "Driver Unit": "Precision-engineered 30mm Carbon Fiber dome",
      "Battery Life": "30 Hours with ANC On (3 min charge = 3 hours playback)",
      "Microphones": "4 Beamforming mics with AI noise suppression",
      "Connectivity": "Bluetooth 5.2, Multipoint connection, LDAC",
      "Warranty": "1 Year Brand Warranty"
    },
    inBox: "Headphones, Collapsible Carrying Case, 3.5mm Audio Cable, USB-C Charging Cable",
    overview: "Industry-leading noise cancellation with ultra-lightweight synthetic leather and transcendent high-resolution acoustic fidelity.",
    reviews: [
      { author: "Deepak S.", city: "Pune", rating: 5, date: "4 days ago", comment: "Blocks out airplane engine drone completely. Best travel headphones period." }
    ]
  },
  {
    id: "lg-oled-c3-65",
    title: "LG evo C3 65\" 4K Cinema OLED TV (120Hz, Dolby Vision IQ & Atmos)",
    category: "tv",
    brand: "LG",
    image: "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=700&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=700&q=80"
    ],
    variants: [
      { name: "55-inch OLED", price: 104990, mrp: 189990 },
      { name: "65-inch OLED", price: 139990, mrp: 249990 }
    ],
    colors: ["Dark Titan Bezel"],
    flashPrice: 139990,
    mrp: 249990,
    discountPercent: 44,
    rating: 4.9,
    reviewCount: 612,
    stockTotal: 25,
    stockClaimed: 23,
    bankOffer: "₹8,000 Instant Bank Discount + Free Soundbar Worth ₹9,990",
    emiText: "No Cost EMI from ₹11,665/month",
    badge: "⚡ MASSIVE 44% OFF",
    carePrice: 4999,
    specs: {
      "Screen Size": "65-inch 4K Ultra HD (3840 x 2160)",
      "Panel": "Self-Lit OLED evo with Brightness Booster",
      "Processor": "α9 AI Processor Gen6 with AI Super Upscaling",
      "Gaming": "4x HDMI 2.1 (4K@120Hz), VRR, G-Sync & FreeSync",
      "Audio": "40W 2.2 Channel Dolby Atmos audio",
      "Warranty": "3 Years Comprehensive LG Warranty"
    },
    inBox: "65\" OLED TV, Magic Remote Control, Stand, Power Cable, Wall Mount",
    overview: "Infinite contrast, true blacks, 0.1ms response times for gaming, and cinema-grade HDR mastering in a razor-thin glass bezel.",
    reviews: [
      { author: "Arjun K.", city: "Bengaluru", rating: 5, date: "1 week ago", comment: "Black levels are infinite. Watching 4K movies in a dark room feels like a private IMAX." }
    ]
  },
  {
    id: "dyson-v12-detect",
    title: "Dyson V12 Detect Slim Total Clean Cordless Vacuum Cleaner",
    category: "appliances",
    brand: "Dyson",
    image: "https://images.unsplash.com/photo-1558317374-067fb5f30001?auto=format&fit=crop&w=700&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1558317374-067fb5f30001?auto=format&fit=crop&w=700&q=80"
    ],
    variants: [
      { name: "Total Clean Edition", price: 41900, mrp: 55900 }
    ],
    colors: ["Yellow / Nickel"],
    flashPrice: 41900,
    mrp: 55900,
    discountPercent: 25,
    rating: 4.7,
    reviewCount: 420,
    stockTotal: 35,
    stockClaimed: 30,
    bankOffer: "Extra ₹3,000 Off on Exchange + ₹2,000 Bank Cashback",
    emiText: "No Cost EMI from ₹3,492/month",
    badge: "🏠 CLEANING TECH",
    carePrice: 1999,
    specs: {
      "Suction Power": "150 AW Dyson Hyperdymium Motor",
      "Run Time": "Up to 60 Minutes fade-free battery",
      "Illumination": "Laser Slim Fluffy head reveals invisible dust",
      "Filtration": "Whole-machine filtration captures 99.99% particles",
      "Weight": "2.2 kg ultra-lightweight body",
      "Warranty": "2 Years Official Dyson India Guarantee"
    },
    inBox: "V12 Detect, Fluffy Laser Cleaner Head, Motorbar Cleaner Head, Hair Screw Tool, Combination Tool, Crevice Tool, Wall Dock",
    overview: "Green laser reveals microscopic dust; acoustic piezo sensor automatically measures dust particles, dynamically scaling motor power.",
    reviews: [
      { author: "Sneha P.", city: "Mumbai", rating: 5, date: "3 days ago", comment: "The laser beam is both addictive and shocking. Picks up pet hair effortlessly from carpets." }
    ]
  },
  {
    id: "ps5-slim-bundle",
    title: "Sony PlayStation 5 Slim Disc Edition + DualSense Controller Bundle",
    category: "gaming",
    brand: "Sony",
    image: "https://images.unsplash.com/photo-1606813907291-d86efa9b94db?auto=format&fit=crop&w=700&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1606813907291-d86efa9b94db?auto=format&fit=crop&w=700&q=80"
    ],
    variants: [
      { name: "1TB Disc Edition", price: 48990, mrp: 58990 }
    ],
    colors: ["Classic White Matte"],
    flashPrice: 48990,
    mrp: 58990,
    discountPercent: 17,
    rating: 4.9,
    reviewCount: 3100,
    stockTotal: 45,
    stockClaimed: 42,
    bankOffer: "₹2,500 Instant Cashback with HDFC Cards",
    emiText: "No Cost EMI from ₹4,082/month",
    badge: "🎮 GAMING ESSENTIAL",
    carePrice: 1999,
    specs: {
      "Storage": "1TB Custom Ultra-High Speed NVMe SSD",
      "Disc Drive": "Ultra HD Blu-ray Optical Disc Drive included",
      "Graphics": "Ray Tracing Support, Up to 120fps with 120Hz output, 4K",
      "Controller": "DualSense with Haptic Feedback & Adaptive Triggers",
      "Audio": "Tempest 3D AudioTech",
      "Warranty": "1 Year Official Sony Warranty"
    },
    inBox: "PS5 Slim Console, Wireless DualSense Controller, 1TB SSD, 2 Horizontal Stand Feet, HDMI Cable, AC Power Cable",
    overview: "Slimmer chassis, 1TB high-speed storage, ray-traced realism, and visceral haptic feedback with DualSense adaptive triggers.",
    reviews: [
      { author: "Varun T.", city: "Chennai", rating: 5, date: "5 days ago", comment: "Fast loading times and Spider-Man 2 in 60fps performance mode looks breathtaking." }
    ]
  },
  {
    id: "apple-watch-ultra-2",
    title: "Apple Watch Ultra 2 (GPS + Cellular, 49mm Titanium, Ocean Band)",
    category: "gaming",
    brand: "Apple",
    image: "https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=700&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=700&q=80"
    ],
    variants: [
      { name: "49mm GPS + Cellular", price: 74900, mrp: 89900 }
    ],
    colors: ["Orange Ocean", "White Ocean", "Blue Alpine"],
    flashPrice: 74900,
    mrp: 89900,
    discountPercent: 17,
    rating: 4.8,
    reviewCount: 520,
    stockTotal: 20,
    stockClaimed: 18,
    bankOffer: "₹4,000 Instant Discount with Bank Cards",
    emiText: "No Cost EMI from ₹6,242/month",
    badge: "⚡ RUGGED PRO",
    carePrice: 2499,
    specs: {
      "Case": "49mm Aerospace-grade Titanium with Sapphire Crystal",
      "Display": "Always-On Retina display with 3000 nits peak brightness",
      "Chip": "S9 SiP with Double Tap gesture and Precision Finding",
      "Water Resistance": "100m water resistance, dive computer ready to 40m",
      "Battery Life": "Up to 36 hours (72 hours in Low Power Mode)",
      "Warranty": "1 Year Apple Brand Warranty"
    },
    inBox: "Titanium Case, Ocean Band, Apple Watch Magnetic Fast Charger to USB-C Cable (1m)",
    overview: "Built for endurance, outdoor exploration, and extreme watersports with titanium durability, dual-frequency GPS, and up to 36 hours battery life.",
    reviews: [
      { author: "Karan D.", city: "Kolkata", rating: 5, date: "6 days ago", comment: "3000 nits display is crystal clear even on sunny trail runs. Built like a luxury tank." }
    ]
  },
  {
    id: "iphone-16-pro",
    title: "Apple iPhone 16 Pro (256GB, Desert Titanium)",
    category: "phones",
    brand: "Apple",
    image: "https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=700&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=700&q=80"
    ],
    variants: [
      { label: "256GB · Desert Titanium", price: 114900, mrp: 129900 },
      { label: "512GB · Natural Titanium", price: 134900, mrp: 149900 }
    ],
    flashPrice: 114900,
    mrp: 129900,
    discountPercent: 12,
    rating: 4.9,
    reviewCount: 1140,
    stockTotal: 40,
    stockClaimed: 33,
    bankOffer: "₹5,000 Instant Discount with HDFC & ICICI Cards",
    emiText: "No Cost EMI from ₹9,575/month",
    badge: "🔥 FLAGSHIP DROP",
    carePrice: 3499,
    specs: {
      "Display": "6.3\" Super Retina XDR ProMotion 120Hz",
      "Chipset": "A18 Pro 3nm Chip with 6-Core GPU",
      "Camera": "48MP Fusion + 48MP Ultra Wide + 5x Telephoto",
      "Video": "4K 120fps Dolby Vision with Camera Control",
      "Build": "Grade 5 Titanium with Ceramic Shield",
      "Warranty": "1 Year Apple Brand Warranty"
    },
    inBox: "iPhone 16 Pro, USB-C Woven Charge Cable (1m), Documentation",
    overview: "Powered by the A18 Pro chip with Grade 5 titanium design, 4K 120fps Dolby Vision capture, and dedicated Camera Control.",
    reviews: [
      { author: "Siddharth M.", city: "Mumbai", rating: 5, date: "1 day ago", comment: "Desert Titanium looks unreal in person and Camera Control is super handy." }
    ]
  },
  {
    id: "rog-zephyrus-g16",
    title: "ASUS ROG Zephyrus G16 OLED (Core Ultra 9, RTX 4070, 32GB)",
    category: "laptops",
    brand: "ASUS",
    image: "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?auto=format&fit=crop&w=700&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?auto=format&fit=crop&w=700&q=80"
    ],
    variants: [
      { label: "32GB / 1TB SSD · Eclipse Gray", price: 164990, mrp: 199990 }
    ],
    flashPrice: 164990,
    mrp: 199990,
    discountPercent: 18,
    rating: 4.8,
    reviewCount: 410,
    stockTotal: 15,
    stockClaimed: 12,
    bankOffer: "Flat ₹6,000 Off on No-Cost EMI",
    emiText: "No Cost EMI from ₹13,749/month",
    badge: "⚡ CREATOR PRO",
    carePrice: 3999,
    specs: {
      "Display": "16\" 2.5K 240Hz ROG Nebula OLED",
      "Processor": "Intel Core Ultra 9 185H",
      "Graphics": "NVIDIA GeForce RTX 4070 8GB GDDR6",
      "Memory & SSD": "32GB LPDDR5X + 1TB PCIe 4.0 NVMe",
      "Chassis": "CNC-Machined Aluminum (1.85 kg)",
      "Warranty": "1 Year ASUS Onsite Warranty"
    },
    inBox: "ROG Zephyrus G16, 200W Slim Adapter, ROG Sleeve",
    overview: "Ultra-thin CNC-milled aluminum creator and gaming powerhouse featuring a 240Hz OLED display and RTX 4070 graphics.",
    reviews: [
      { author: "Raghav K.", city: "Bengaluru", rating: 5, date: "3 days ago", comment: "240Hz OLED makes both video editing and gaming effortless." }
    ]
  },
  {
    id: "airpods-max-usbc",
    title: "Apple AirPods Max (USB-C, Midnight Aluminum)",
    category: "audio",
    brand: "Apple",
    image: "https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?auto=format&fit=crop&w=700&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?auto=format&fit=crop&w=700&q=80"
    ],
    variants: [
      { label: "Midnight", price: 49900, mrp: 59900 },
      { label: "Starlight", price: 49900, mrp: 59900 }
    ],
    flashPrice: 49900,
    mrp: 59900,
    discountPercent: 17,
    rating: 4.8,
    reviewCount: 780,
    stockTotal: 35,
    stockClaimed: 28,
    bankOffer: "₹3,000 Instant Cashback on Estore Club Cards",
    emiText: "No Cost EMI from ₹4,158/month",
    badge: "🎧 STUDIO AUDIO",
    carePrice: 1999,
    specs: {
      "Driver": "Apple-designed 40mm dynamic driver",
      "ANC": "Pro-level Active Noise Cancellation + Transparency",
      "Audio": "Personalized Spatial Audio with head tracking",
      "Battery": "Up to 20 hours with ANC & Spatial Audio",
      "Port": "USB-C Lossless Charging & Audio",
      "Warranty": "1 Year Apple Brand Warranty"
    },
    inBox: "AirPods Max, Smart Case, USB-C Charge Cable",
    overview: "Over-ear acoustic perfection machined from anodized aluminum with breathable knit mesh canopy and studio-grade ANC.",
    reviews: [
      { author: "Neha S.", city: "Delhi", rating: 5, date: "2 days ago", comment: "Spatial Audio with Apple TV and USB-C charging is a huge upgrade." }
    ]
  },
  {
    id: "sony-bravia-a80l-55",
    title: "Sony BRAVIA XR A80L 55\" 4K OLED Google TV",
    category: "tv",
    brand: "Sony",
    image: "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=700&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=700&q=80"
    ],
    variants: [
      { label: "55 Inch", price: 139990, mrp: 179990 }
    ],
    flashPrice: 139990,
    mrp: 179990,
    discountPercent: 22,
    rating: 4.9,
    reviewCount: 340,
    stockTotal: 12,
    stockClaimed: 9,
    bankOffer: "Flat ₹7,500 Bank Discount + Free Wall Mount",
    emiText: "No Cost EMI from ₹11,665/month",
    badge: "📺 CINEMA OLED",
    carePrice: 4999,
    specs: {
      "Panel": "55-inch 4K XR OLED 120Hz",
      "Processor": "Cognitive Processor XR",
      "Audio": "Acoustic Surface Audio+ (50W)",
      "Gaming": "HDMI 2.1, VRR, ALLM, Perfect for PS5",
      "Smart OS": "Google TV with Dolby Vision & Atmos",
      "Warranty": "2 Years Sony Comprehensive Warranty"
    },
    inBox: "TV Unit, Voice Remote, Table-Top Stand, Power Cord",
    overview: "Pure OLED blacks powered by Sony's Cognitive Processor XR and Acoustic Surface Audio+ where the screen itself acts as the speaker.",
    reviews: [
      { author: "Vikrant P.", city: "Pune", rating: 5, date: "4 days ago", comment: "Sound coming straight from the OLED panel feels like a private cinema." }
    ]
  },
  {
    id: "dyson-tp09-purifier",
    title: "Dyson Purifier Cool Formaldehyde TP09 Air Purifier",
    category: "appliances",
    brand: "Dyson",
    image: "https://images.unsplash.com/photo-1585771724684-38269d6639fd?auto=format&fit=crop&w=700&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1585771724684-38269d6639fd?auto=format&fit=crop&w=700&q=80"
    ],
    variants: [
      { label: "White / Gold", price: 52900, mrp: 65900 }
    ],
    flashPrice: 52900,
    mrp: 65900,
    discountPercent: 20,
    rating: 4.8,
    reviewCount: 490,
    stockTotal: 25,
    stockClaimed: 19,
    bankOffer: "₹2,500 Instant Discount on Cards",
    emiText: "No Cost EMI from ₹4,408/month",
    badge: "🏠 CLEAN AIR",
    carePrice: 1999,
    specs: {
      "Filtration": "HEPA H13 + Activated Carbon + Catalytic Filter",
      "Sensors": "Solid-state Formaldehyde, PM2.5, PM10, VOC, NO2",
      "Airflow": "Air Multiplier 350° Oscillation",
      "Smart Control": "MyDyson App, Alexa & Siri",
      "Noise": "Ultra-quiet Night Mode",
      "Warranty": "2 Years Dyson Official Warranty"
    },
    inBox: "Dyson TP09 Purifier, Remote Control, Pre-installed HEPA Filter",
    overview: "Captures 99.95% of ultrafine particles and continuously destroys formaldehyde with a solid-state sensor and HEPA H13 sealed filtration.",
    reviews: [
      { author: "Meera G.", city: "Gurugram", rating: 5, date: "5 days ago", comment: "AQI inside dropped from 180 to 12 in twenty minutes." }
    ]
  },
  {
    id: "nintendo-switch-oled",
    title: "Nintendo Switch OLED Model (Mario Red Edition, 64GB)",
    category: "gaming",
    brand: "Nintendo",
    image: "https://images.unsplash.com/photo-1578303512597-81e6cc155b3e?auto=format&fit=crop&w=700&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1578303512597-81e6cc155b3e?auto=format&fit=crop&w=700&q=80"
    ],
    variants: [
      { label: "64GB · Mario Red", price: 29990, mrp: 36990 }
    ],
    flashPrice: 29990,
    mrp: 36990,
    discountPercent: 19,
    rating: 4.9,
    reviewCount: 670,
    stockTotal: 30,
    stockClaimed: 24,
    bankOffer: "₹1,500 Instant Discount on UPI & Cards",
    emiText: "No Cost EMI from ₹2,499/month",
    badge: "🎮 PORTABLE OLED",
    carePrice: 1499,
    specs: {
      "Display": "7-inch Vibrant OLED Touchscreen",
      "Storage": "64GB Internal (microSD expandable)",
      "Audio": "Enhanced onboard stereo speakers",
      "Dock": "Wired LAN port included in dock",
      "Battery": "4.5 to 9 hours handheld play",
      "Warranty": "1 Year Seller Replacement Warranty"
    },
    inBox: "Switch OLED Console, Joy-Con (L/R), Dock, HDMI Cable, AC Adapter",
    overview: "Play at home on the TV or on the go with a vibrant 7-inch OLED screen, wide adjustable stand, and enhanced tabletop audio.",
    reviews: [
      { author: "Arjun R.", city: "Hyderabad", rating: 5, date: "2 days ago", comment: "The 7-inch OLED colors make Tears of the Kingdom look phenomenal." }
    ]
  },
  {
    id: "oneplus-13-5g",
    title: "OnePlus 13 5G (16GB RAM, 512GB, Midnight Ocean)",
    category: "phones",
    brand: "OnePlus",
    image: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=700&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=700&q=80"
    ],
    variants: [
      { label: "16GB / 512GB · Midnight Ocean", price: 69999, mrp: 79999 },
      { label: "12GB / 256GB · Arctic Dawn", price: 63999, mrp: 72999 }
    ],
    flashPrice: 69999,
    mrp: 79999,
    discountPercent: 13,
    rating: 4.8,
    reviewCount: 620,
    stockTotal: 45,
    stockClaimed: 36,
    bankOffer: "₹4,000 Instant Discount with ICICI & OneCard",
    emiText: "No Cost EMI from ₹5,833/month",
    badge: "⚡ 100W SUPERVOOC",
    carePrice: 2499,
    specs: {
      "Display": "6.82\" 2K 120Hz ProXDR LTPO AMOLED",
      "Processor": "Snapdragon 8 Elite (3nm)",
      "Camera": "Triple 50MP Hasselblad 5th-Gen System",
      "Battery": "6000mAh Silicon-Carbon + 100W Wired / 50W Wireless",
      "Durability": "IP68 & IP69 Water/Dust Resistance",
      "Warranty": "1 Year OnePlus Brand Warranty"
    },
    inBox: "OnePlus 13, 100W SUPERVOOC Charger, USB-C Cable, Protective Case",
    overview: "Flagship Snapdragon 8 Elite performance with a 6000mAh silicon-carbon battery, IP69 rating, and 5th-gen Hasselblad triple 50MP cameras.",
    reviews: [
      { author: "Pranav V.", city: "Pune", rating: 5, date: "1 day ago", comment: "Two-day battery life and 100W top-up in 28 minutes is unbeatable." }
    ]
  },
  {
    id: "dell-xps-14-oled",
    title: "Dell XPS 14 OLED (Intel Core Ultra 7, RTX 4050, 16GB/1TB)",
    category: "laptops",
    brand: "Dell",
    image: "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=700&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=700&q=80"
    ],
    variants: [
      { label: "16GB / 1TB · Platinum Silver", price: 154990, mrp: 184990 }
    ],
    flashPrice: 154990,
    mrp: 184990,
    discountPercent: 16,
    rating: 4.7,
    reviewCount: 280,
    stockTotal: 18,
    stockClaimed: 14,
    bankOffer: "₹6,500 Cashback on HDFC & Axis Cards",
    emiText: "No Cost EMI from ₹12,916/month",
    badge: "💻 STUDIO ULTRA",
    carePrice: 3999,
    specs: {
      "Display": "14.5\" 3.2K 120Hz InfinityEdge OLED Touch",
      "Processor": "Intel Core Ultra 7 155H",
      "Graphics": "NVIDIA GeForce RTX 4050 6GB",
      "Memory & SSD": "16GB LPDDR5X + 1TB PCIe 4.0 SSD",
      "Build": "CNC Aluminum & Gorilla Glass 3",
      "Warranty": "1 Year Dell Premium Support"
    },
    inBox: "Dell XPS 14, 100W USB-C Power Adapter, USB-C to USB-A/HDMI Dongle",
    overview: "Iconic minimalist CNC aluminum chassis with a seamless glass haptic trackpad, capacitive touch function row, and 3.2K OLED display.",
    reviews: [
      { author: "Tanya R.", city: "Mumbai", rating: 5, date: "3 days ago", comment: "The 3.2K OLED screen and seamless trackpad feel futuristic." }
    ]
  },
  {
    id: "bose-qc-ultra",
    title: "Bose QuietComfort Ultra Wireless Headphones (Sandstone)",
    category: "audio",
    brand: "Bose",
    image: "https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=700&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=700&q=80"
    ],
    variants: [
      { label: "Sandstone", price: 28900, mrp: 35900 },
      { label: "Triple Black", price: 28900, mrp: 35900 }
    ],
    flashPrice: 28900,
    mrp: 35900,
    discountPercent: 19,
    rating: 4.8,
    reviewCount: 540,
    stockTotal: 32,
    stockClaimed: 26,
    bankOffer: "₹2,000 Instant Off on Estore Club Cards",
    emiText: "No Cost EMI from ₹2,408/month",
    badge: "🎧 SPATIAL ANC",
    carePrice: 1499,
    specs: {
      "Noise Cancellation": "World-class CustomTune Active Noise Cancellation",
      "Spatial Audio": "Bose Immersive Audio with Head Tracking",
      "Battery": "Up to 24 hours (18 hrs with Immersive Audio)",
      "Connectivity": "Bluetooth 5.3 + Snapdragon Sound aptX Adaptive",
      "Comfort": "Plush protein-leather cushions",
      "Warranty": "1 Year Bose India Warranty"
    },
    inBox: "Bose QC Ultra Headphones, Carry Case, USB-C Cable, 3.5mm Audio Cable",
    overview: "Breakthrough Bose Immersive Audio paired with CustomTune noise cancellation tailored to the exact shape of your ears.",
    reviews: [
      { author: "Kunal B.", city: "Chennai", rating: 5, date: "4 days ago", comment: "Best-in-class ANC for flights and unmatched ear cushion comfort." }
    ]
  },
  {
    id: "samsung-s95d-oled",
    title: "Samsung S95D 65\" 4K QD-OLED Glare-Free Smart TV",
    category: "tv",
    brand: "Samsung",
    image: "https://images.unsplash.com/photo-1593784991095-a205069470b6?auto=format&fit=crop&w=700&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1593784991095-a205069470b6?auto=format&fit=crop&w=700&q=80"
    ],
    variants: [
      { label: "65 Inch · Glare-Free QD-OLED", price: 219990, mrp: 279990 }
    ],
    flashPrice: 219990,
    mrp: 279990,
    discountPercent: 21,
    rating: 4.9,
    reviewCount: 195,
    stockTotal: 10,
    stockClaimed: 8,
    bankOffer: "₹12,000 Instant Bank Cashback + Free Installation",
    emiText: "No Cost EMI from ₹18,332/month",
    badge: "📺 QD-OLED PRO",
    carePrice: 5999,
    specs: {
      "Panel": "65\" 4K Glare-Free QD-OLED 144Hz",
      "Processor": "NQ4 AI Gen2 Processor",
      "Audio": "70W 4.2.2Ch Dolby Atmos Object Tracking Sound+",
      "Design": "11mm Infinity One + Attachable One Connect Box",
      "Gaming": "4x HDMI 2.1, FreeSync Premium Pro, 144Hz",
      "Warranty": "2 Years Samsung Comprehensive Warranty"
    },
    inBox: "S95D TV, One Connect Box, SolarCell Remote, Power Cable",
    overview: "Samsung's brightest QD-OLED TV featuring a revolutionary matte Glare-Free coating so daytime reflections disappear completely.",
    reviews: [
      { author: "Devika N.", city: "Bengaluru", rating: 5, date: "2 days ago", comment: "Zero reflections even with floor-to-ceiling living room windows." }
    ]
  },
  {
    id: "roborock-s8-maxv",
    title: "Roborock S8 MaxV Ultra Robot Vacuum & Hot-Water Mop",
    category: "appliances",
    brand: "Roborock",
    image: "https://images.unsplash.com/photo-1558317374-067fb5f30001?auto=format&fit=crop&w=700&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1558317374-067fb5f30001?auto=format&fit=crop&w=700&q=80"
    ],
    variants: [
      { label: "Obsidian Black · Auto-Empty Dock", price: 94990, mrp: 119990 }
    ],
    flashPrice: 94990,
    mrp: 119990,
    discountPercent: 21,
    rating: 4.9,
    reviewCount: 230,
    stockTotal: 16,
    stockClaimed: 13,
    bankOffer: "₹4,000 Off on Cards + Free Detergent Pack",
    emiText: "No Cost EMI from ₹7,916/month",
    badge: "🏠 SMART HOME",
    carePrice: 2999,
    specs: {
      "Suction": "10,000Pa HyperForce Extreme Suction",
      "Mopping": "VibraRise 3.0 Sonic Mop + FlexiArm Edge Brush",
      "Dock": "8-in-1 RockDock Ultra (60°C Hot Water Wash & Dry)",
      "Navigation": "Reactive AI 2.0 Obstacle Recognition + LiDAR",
      "Voice": "Built-in 'Hello Rocky' Offline Voice Assistant",
      "Warranty": "2 Years Official Onsite Warranty"
    },
    inBox: "Roborock S8 MaxV Ultra, RockDock Ultra, Dust Bag, Power Cable",
    overview: "Hands-free floor care with 10,000Pa suction, extendable corner arm, and a self-cleaning 60°C hot-water mop washing dock.",
    reviews: [
      { author: "Shreya T.", city: "Mumbai", rating: 5, date: "5 days ago", comment: "Reaches right into kitchen corners and washes its own mop with hot water." }
    ]
  },
  {
    id: "rog-ally-x",
    title: "ASUS ROG Ally X Handheld Gaming PC (24GB RAM, 1TB SSD)",
    category: "gaming",
    brand: "ASUS",
    image: "https://images.unsplash.com/photo-1612287230202-1ff1d85d1bdf?auto=format&fit=crop&w=700&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1612287230202-1ff1d85d1bdf?auto=format&fit=crop&w=700&q=80"
    ],
    variants: [
      { label: "24GB / 1TB · Obsidian Black", price: 79990, mrp: 89990 }
    ],
    flashPrice: 79990,
    mrp: 89990,
    discountPercent: 11,
    rating: 4.8,
    reviewCount: 380,
    stockTotal: 22,
    stockClaimed: 18,
    bankOffer: "₹3,000 Instant Discount + 3M Game Pass",
    emiText: "No Cost EMI from ₹6,665/month",
    badge: "🎮 PC HANDHELD",
    carePrice: 2499,
    specs: {
      "Display": "7\" FHD 120Hz VRR 500-nit Touchscreen",
      "APU": "AMD Ryzen Z1 Extreme (RDNA 3 Graphics)",
      "Memory & SSD": "24GB LPDDR5X-7500 + 1TB M.2 2280 SSD",
      "Battery": "80Wh High-Capacity Battery (2x Playtime)",
      "Ports": "Dual USB-C (1x USB4 Thunderbolt compatible)",
      "Warranty": "1 Year ASUS Warranty"
    },
    inBox: "ROG Ally X Console, 65W USB-C Charger, Stand",
    overview: "Upgraded Windows 11 handheld powerhouse with an 80Wh battery, 24GB fast RAM, 1TB SSD, and dual USB-C ports.",
    reviews: [
      { author: "Kabir S.", city: "Delhi", rating: 5, date: "1 day ago", comment: "80Wh battery lets me play AAA titles on flights without needing a power bank." }
    ]
  },
  ...(typeof EXTRA_PRODUCTS !== "undefined" ? EXTRA_PRODUCTS : [])
];

// Live Social Proof Activities
const SOCIAL_PROOF_EVENTS = [
  { name: "Rajesh S.", city: "Bengaluru", product: "Apple MacBook Air 15\" M3", time: "2 mins ago" },
  { name: "Pooja M.", city: "Mumbai", product: "Sony WH-1000XM5 ANC Headphones", time: "3 mins ago" },
  { name: "Amit K.", city: "Delhi NCR", product: "Samsung Galaxy S24 Ultra 5G", time: "Just now" },
  { name: "Divya N.", city: "Hyderabad", product: "Dyson V12 Detect Slim Vacuum", time: "5 mins ago" },
  { name: "Suresh P.", city: "Pune", product: "LG evo C3 65\" 4K OLED TV", time: "4 mins ago" },
  { name: "Nikhil B.", city: "Chennai", product: "PlayStation 5 Slim Disc Bundle", time: "6 mins ago" }
];

// Supported Metro Delivery Hubs
const METRO_HUBS = {
  "400001": { city: "Mumbai", store: "Estore Phoenix Palladium, Lower Parel", time: "2-Hour Express" },
  "110001": { city: "Delhi", store: "Estore Connaught Place, Block E", time: "2-Hour Express" },
  "560001": { city: "Bengaluru", store: "Estore 100ft Road, Indiranagar", time: "2-Hour Express" },
  "500081": { city: "Hyderabad", store: "Estore Jubilee Hills, Road No 36", time: "2-Hour Express" },
  "600001": { city: "Chennai", store: "Estore Express Avenue Mall, Royapettah", time: "2-Hour Express" },
  "411001": { city: "Pune", store: "Estore Amanora Mall, Hadapsar", time: "2-Hour Express" },
  "700001": { city: "Kolkata", store: "Estore South City Mall, Jadavpur", time: "Same-Day Delivery" }
};

// State
let cart = [];
let activeCategory = "all";
let searchQuery = "";
let appliedCoupon = null;
let deliveryPincode = "400001";
let comparedProductIds = [];
let addEstoreCare = false;
let countdownTime = { hours: 3, minutes: 41, seconds: 28, milliseconds: 90 };
let currentQuickViewProduct = null;
let selectedVariantIndex = 0;
let lastCreatedOrder = null;

function formatINR(number) {
  return "₹" + Math.round(number).toLocaleString("en-IN");
}

// Countdown Engine
function startCountdown() {
  const hoursEls = document.querySelectorAll(".timer-hours");
  const minsEls = document.querySelectorAll(".timer-mins");
  const secsEls = document.querySelectorAll(".timer-secs");
  const msEls = document.querySelectorAll(".timer-ms");

  setInterval(() => {
    countdownTime.milliseconds -= 7;
    if (countdownTime.milliseconds <= 0) {
      countdownTime.milliseconds = 99;
      countdownTime.seconds -= 1;
      if (countdownTime.seconds < 0) {
        countdownTime.seconds = 59;
        countdownTime.minutes -= 1;
        if (countdownTime.minutes < 0) {
          countdownTime.minutes = 59;
          countdownTime.hours -= 1;
          if (countdownTime.hours < 0) countdownTime.hours = 4;
        }
      }
    }

    const hStr = String(countdownTime.hours).padStart(2, '0');
    const mStr = String(countdownTime.minutes).padStart(2, '0');
    const sStr = String(countdownTime.seconds).padStart(2, '0');
    const msStr = String(Math.floor(countdownTime.milliseconds)).padStart(2, '0');

    hoursEls.forEach(el => el.textContent = hStr);
    minsEls.forEach(el => el.textContent = mStr);
    secsEls.forEach(el => el.textContent = sStr);
    msEls.forEach(el => el.textContent = msStr);
  }, 70);
}

// Toast Notifications
function showToast(title, message = "", type = "success") {
  const container = document.getElementById("toast-container");
  if (!container) return;

  const toast = document.createElement("div");
  toast.className = "toast";

  let iconSvg = type === "success" 
    ? `<svg class="w-5 h-5 text-emerald-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7"/></svg>`
    : `<svg class="w-5 h-5 text-rose-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/></svg>`;

  toast.innerHTML = `
    ${iconSvg}
    <div class="flex flex-col">
      <span class="text-xs font-bold text-slate-900">${title}</span>
      ${message ? `<span class="text-[11px] text-slate-500 font-normal mt-0.5">${message}</span>` : ""}
    </div>
  `;

  container.appendChild(toast);
  setTimeout(() => {
    toast.style.transition = "opacity 0.3s ease, transform 0.3s ease";
    toast.style.opacity = "0";
    toast.style.transform = "translateY(15px)";
    setTimeout(() => toast.remove(), 300);
  }, 3200);
}

// Live Social Proof Toast Generator
function startSocialProof() {
  const toast = document.getElementById("social-proof-toast");
  if (!toast) return;

  let index = 0;
  setInterval(() => {
    const item = SOCIAL_PROOF_EVENTS[index % SOCIAL_PROOF_EVENTS.length];
    index++;

    toast.innerHTML = `
      <div class="bg-white/95 backdrop-blur-md border border-slate-200 rounded-2xl p-3 shadow-xl flex items-center gap-3 max-w-sm pointer-events-auto">
        <div class="w-9 h-9 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center text-teal-700 font-black text-xs flex-shrink-0">
          ⚡
        </div>
        <div class="flex-1 min-w-0 text-left">
          <p class="text-xs font-bold text-slate-900 truncate">${item.name} (${item.city})</p>
          <p class="text-[11px] text-slate-500 truncate">Bought ${item.product}</p>
          <span class="text-[10px] font-semibold text-emerald-600">${item.time} • Verified Order</span>
        </div>
        <button onclick="document.getElementById('social-proof-toast').classList.remove('show')" class="text-slate-400 hover:text-slate-600 text-xs p-1">✕</button>
      </div>
    `;

    toast.classList.add("show");
    setTimeout(() => {
      toast.classList.remove("show");
    }, 6000);
  }, 18000);
}

// Render Products Grid
function renderProducts() {
  const container = document.getElementById("products-grid");
  if (!container) return;

  let filtered = PRODUCTS_DATA.filter(p => {
    const matchesCat = activeCategory === "all" || p.category === activeCategory;
    const matchesSearch = !searchQuery || 
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      p.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="col-span-full py-16 text-center bg-white rounded-2xl border border-slate-200">
        <svg class="w-16 h-16 text-slate-300 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
        <h3 class="text-lg font-bold text-slate-800">No Matching Electronics Found</h3>
        <p class="text-sm text-slate-500 mt-1">Try another search keyword or select an active category tab.</p>
        <button onclick="resetFilters()" class="mt-4 px-4 py-2 bg-teal-600 text-white rounded-lg text-xs font-bold hover:bg-teal-700 transition">Show All Flash Deals</button>
      </div>
    `;
    return;
  }

  container.innerHTML = filtered.map(p => {
    const savings = p.mrp - p.flashPrice;
    const claimedPct = Math.round((p.stockClaimed / p.stockTotal) * 100);
    const remainingUnits = p.stockTotal - p.stockClaimed;
    const isCompared = comparedProductIds.includes(p.id);

    return `
      <div class="estore-card p-4 sm:p-5 flex flex-col justify-between group relative overflow-hidden" data-id="${p.id}">
        <!-- Top Ribbon -->
        <div class="flex items-center justify-between mb-3">
          <span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold uppercase tracking-wide bg-rose-50 text-rose-600 border border-rose-200">
            <span class="w-1.5 h-1.5 rounded-full bg-rose-500 animate-ping"></span>
            ${p.badge}
          </span>
          
          <!-- Compare & Wishlist -->
          <div class="flex items-center gap-2">
            <label class="flex items-center gap-1 cursor-pointer text-[11px] font-semibold text-slate-500 hover:text-slate-800 select-none">
              <input type="checkbox" ${isCompared ? 'checked' : ''} onchange="toggleCompare('${p.id}')" class="rounded border-slate-300 text-teal-600 focus:ring-teal-500">
              <span>Compare</span>
            </label>
            <button onclick="toggleWishlist('${p.id}')" class="p-1 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-500 transition" aria-label="Save ${p.title}">
              <svg class="w-4 h-4 ${getWishlist().includes(p.id) ? 'fill-rose-500 text-rose-500' : ''}" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/></svg>
            </button>
          </div>
        </div>

        <!-- Product Image & Quick View -->
        <div class="relative w-full aspect-square bg-slate-100 rounded-xl overflow-hidden mb-4 flex items-center justify-center">
          <img 
            src="${p.image}" 
            alt="${p.title}" 
            class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            loading="lazy"
            onerror="this.src='https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=500&q=80'"
          />
          <button 
            onclick="openQuickView('${p.id}')"
            class="absolute bottom-3 inset-x-4 bg-white/95 backdrop-blur-md border border-slate-200 text-slate-800 text-xs font-bold py-2 rounded-lg opacity-0 group-hover:opacity-100 transition-all duration-200 shadow-md hover:bg-teal-600 hover:text-white hover:border-teal-600 flex items-center justify-center gap-1.5"
          >
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
            Quick Specs & Variants
          </button>
        </div>

        <!-- Title & Rating -->
        <div>
          <div class="flex items-center gap-1.5 mb-1.5">
            <span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
              ${p.rating} ★
            </span>
            <span class="text-[11px] text-slate-400">(${p.reviewCount.toLocaleString()} ratings)</span>
          </div>
          <h3 class="text-sm font-bold text-slate-900 line-clamp-2 hover:text-teal-700 transition cursor-pointer mb-2" onclick="openQuickView('${p.id}')">
            ${p.title}
          </h3>
        </div>

        <!-- Price Section -->
        <div class="pt-2 border-t border-slate-100">
          <div class="flex items-baseline gap-2">
            <span class="text-xl font-extrabold text-slate-900 font-mono tracking-tight">${formatINR(p.flashPrice)}</span>
            <span class="text-xs text-slate-400 line-through font-mono">${formatINR(p.mrp)}</span>
          </div>
          <div class="text-[11px] font-semibold text-emerald-600 mt-0.5">
            Save ${formatINR(savings)} (${p.discountPercent}% Off)
          </div>

          <!-- Bank Offer Tag -->
          <div class="mt-2.5 p-2 rounded-lg bg-teal-50/70 border border-teal-100 flex items-start gap-1.5">
            <svg class="w-3.5 h-3.5 text-teal-700 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"/></svg>
            <div class="text-[11px] text-teal-900 font-medium leading-tight line-clamp-1">
              ${p.bankOffer}
            </div>
          </div>

          <!-- Stock Progress -->
          <div class="mt-3">
            <div class="flex items-center justify-between text-[11px] mb-1">
              <span class="font-bold text-rose-600">${claimedPct}% Claimed</span>
              <span class="text-slate-400 font-medium">Only ${remainingUnits} units left</span>
            </div>
            <div class="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
              <div class="h-full bg-gradient-to-r from-rose-500 to-amber-500 rounded-full stock-shimmer" style="width: ${claimedPct}%"></div>
            </div>
          </div>

          <!-- Action Buttons -->
          <div class="grid grid-cols-2 gap-2 mt-4">
            <button 
              onclick="addToCart('${p.id}', event)" 
              class="w-full py-2.5 px-2 bg-white border border-slate-300 hover:border-slate-800 text-slate-800 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1.5 active:scale-95"
            >
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"/></svg>
              Add to Bag
            </button>
            <button 
              onclick="buyNow('${p.id}')" 
              class="w-full py-2.5 px-2 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-extrabold transition shadow-sm hover:shadow-teal-600/20 active:scale-95 flex items-center justify-center gap-1"
            >
              ⚡ Buy Now
            </button>
          </div>
        </div>
      </div>
    `;
  }).join("");
}

// Compare Bar & Comparison Matrix
function toggleCompare(productId) {
  if (comparedProductIds.includes(productId)) {
    comparedProductIds = comparedProductIds.filter(id => id !== productId);
  } else {
    if (comparedProductIds.length >= 3) {
      showToast("Comparison Limit Reached", "You can compare up to 3 electronics at a time.", "error");
      renderProducts();
      return;
    }
    comparedProductIds.push(productId);
  }
  updateCompareBar();
  renderProducts();
}

function updateCompareBar() {
  const bar = document.getElementById("compare-floating-bar");
  const countSpan = document.getElementById("compare-count");
  if (!bar || !countSpan) return;

  countSpan.textContent = `${comparedProductIds.length}/3`;
  if (comparedProductIds.length > 0) {
    bar.classList.add("open");
  } else {
    bar.classList.remove("open");
  }
}

function clearCompare() {
  comparedProductIds = [];
  updateCompareBar();
  renderProducts();
}

function openCompareModal() {
  if (comparedProductIds.length < 2) {
    showToast("Select at least 2 gadgets", "Pick 2 or 3 items to view their side-by-side comparison.", "error");
    return;
  }
  const modal = document.getElementById("compare-modal");
  const content = document.getElementById("compare-content");
  if (!modal || !content) return;

  const items = comparedProductIds.map(id => PRODUCTS_DATA.find(p => p.id === id)).filter(Boolean);

  content.innerHTML = `
    <div class="p-6">
      <div class="flex items-center justify-between pb-4 border-b border-slate-200 mb-6">
        <div>
          <h3 class="text-lg font-black text-slate-900">Side-by-Side Product Comparison</h3>
          <p class="text-xs text-slate-500">Benchmark specs, pricing, and warranty across your shortlisted devices</p>
        </div>
        <button onclick="clearCompare(); closeCompareModal();" class="text-xs font-bold text-rose-600 hover:underline">
          Clear Comparison
        </button>
      </div>

      <div class="grid grid-cols-${items.length} gap-4 overflow-x-auto">
        ${items.map(item => `
          <div class="p-4 bg-slate-50 rounded-xl border border-slate-200 flex flex-col justify-between">
            <img src="${item.image}" alt="${item.title}" class="w-full h-36 object-cover rounded-lg mb-3" />
            <h4 class="text-xs font-bold text-slate-900 line-clamp-2 mb-2">${item.title}</h4>
            <div class="text-base font-extrabold text-slate-900 font-mono mb-3">${formatINR(item.flashPrice)}</div>
            
            <div class="space-y-2 text-[11px] border-t border-slate-200 pt-3">
              ${Object.entries(item.specs).map(([k, v]) => `
                <div>
                  <span class="text-slate-400 block">${k}</span>
                  <span class="font-bold text-slate-800">${v}</span>
                </div>
              `).join("")}
            </div>

            <button onclick="addToCart('${item.id}'); closeCompareModal();" class="w-full mt-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-lg text-xs transition">
              Add to Bag
            </button>
          </div>
        `).join("")}
      </div>
    </div>
  `;

  modal.classList.add("open");
}

function closeCompareModal() {
  const modal = document.getElementById("compare-modal");
  if (modal) modal.classList.remove("open");
}

// Category Tabs
function setupCategories() {
  const container = document.getElementById("categories-pills");
  if (!container) return;

  const cats = [
    { id: "all", label: "🔥 All Flash Deals", count: PRODUCTS_DATA.length },
    { id: "phones", label: "📱 Mobiles & 5G", count: PRODUCTS_DATA.filter(p => p.category === "phones").length },
    { id: "laptops", label: "💻 Laptops & Macs", count: PRODUCTS_DATA.filter(p => p.category === "laptops").length },
    { id: "audio", label: "🎧 Audio & Noise-Cancelling", count: PRODUCTS_DATA.filter(p => p.category === "audio").length },
    { id: "tv", label: "📺 4K OLED Smart TVs", count: PRODUCTS_DATA.filter(p => p.category === "tv").length },
    { id: "appliances", label: "🏠 Home & Dyson Tech", count: PRODUCTS_DATA.filter(p => p.category === "appliances").length },
    { id: "gaming", label: "🎮 Gaming & Consoles", count: PRODUCTS_DATA.filter(p => p.category === "gaming").length }
  ];

  container.innerHTML = cats.map(c => `
    <button 
      onclick="selectCategory('${c.id}')"
      class="category-pill px-4 py-2 rounded-full text-xs font-bold border border-slate-200 bg-white text-slate-700 ${activeCategory === c.id ? 'active' : ''}"
    >
      ${c.label} <span class="ml-1 opacity-70">(${c.count})</span>
    </button>
  `).join("");
}

function selectCategory(catId) {
  activeCategory = catId;
  setupCategories();
  renderProducts();
}

function resetFilters() {
  activeCategory = "all";
  searchQuery = "";
  const input = document.getElementById("search-input");
  if (input) input.value = "";
  setupCategories();
  renderProducts();
}

// Pincode Modal & Store Hub Verification
function openPincodeModal() {
  const modal = document.getElementById("pincode-modal");
  if (modal) modal.classList.add("open");
}

function closePincodeModal() {
  const modal = document.getElementById("pincode-modal");
  if (modal) modal.classList.remove("open");
}

function selectMetroPincode(code) {
  document.getElementById("pincode-input-field").value = code;
  verifyPincodeFromModal();
}

function verifyPincodeFromModal() {
  const input = document.getElementById("pincode-input-field");
  const code = (input ? input.value : "").trim();
  if (!code || code.length < 6) {
    showToast("Invalid Postal Code", "Please enter a valid 6-digit PIN.", "error");
    return;
  }

  deliveryPincode = code;
  const hub = METRO_HUBS[code] || { city: "Metro Hub", store: "Estore Regional Fulfillment Center", time: "Express 24-Hr" };

  const locEl = document.getElementById("header-location");
  if (locEl) {
    locEl.textContent = `Deliver to: ${code} (${hub.city})`;
  }

  showToast("Express Pincode Updated", `Assigned Hub: ${hub.store}. Ready for ${hub.time}.`);
  closePincodeModal();
}

// Cart System with Estore Care+ Protection Add-on
function addToCart(productId, event) {
  if (event) event.stopPropagation();
  const product = PRODUCTS_DATA.find(p => p.id === productId);
  if (!product) return;

  const existing = cart.find(item => item.id === productId);
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ ...product, quantity: 1 });
  }

  updateCartUI();
  toggleCart(true);
  showToast("Added to Flash Cart", `${product.title.substring(0, 32)}... added to your bag.`);
}

function removeFromCart(productId) {
  cart = cart.filter(item => item.id !== productId);
  updateCartUI();
  showToast("Item Removed", "Product removed from cart.", "error");
}

function updateQuantity(productId, delta) {
  const item = cart.find(i => i.id === productId);
  if (!item) return;

  item.quantity += delta;
  if (item.quantity <= 0) {
    removeFromCart(productId);
  } else {
    updateCartUI();
  }
}

function toggleEstoreCare() {
  addEstoreCare = !addEstoreCare;
  updateCartUI();
  showToast(addEstoreCare ? "Estore Care+ Warranty Added" : "Estore Care+ Removed", 
    addEstoreCare ? "1-Year Extended Warranty added to your order." : "Warranty removed from your basket.");
}

function saveCartState() {
  try {
    localStorage.setItem("estore_cart", JSON.stringify(cart.map(i => ({ id: i.id, title: i.title, flashPrice: i.flashPrice, mrp: i.mrp, image: i.image, quantity: i.quantity }))));
    localStorage.setItem("estore_checkout_meta", JSON.stringify({ appliedCoupon, addEstoreCare, deliveryPincode }));
  } catch {}
}

function loadCartState() {
  try {
    const savedCart = JSON.parse(localStorage.getItem("estore_cart") || "[]");
    if (Array.isArray(savedCart)) cart = savedCart;
    const meta = JSON.parse(localStorage.getItem("estore_checkout_meta") || "{}");
    if (meta.appliedCoupon) appliedCoupon = meta.appliedCoupon;
    if (typeof meta.addEstoreCare === "boolean") addEstoreCare = meta.addEstoreCare;
    if (meta.deliveryPincode) deliveryPincode = meta.deliveryPincode;
  } catch {}
}

function updateCartUI() {
  saveCartState();
  const badge = document.getElementById("cart-badge");
  const countSpan = document.getElementById("cart-drawer-count");
  const itemsContainer = document.getElementById("cart-items");
  const subtotalEl = document.getElementById("cart-subtotal");
  const discountEl = document.getElementById("cart-discount");
  const careEl = document.getElementById("cart-estorecare");
  const totalEl = document.getElementById("cart-total");

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  if (badge) {
    badge.textContent = totalItems;
    badge.style.display = totalItems > 0 ? "flex" : "none";
  }
  if (countSpan) countSpan.textContent = `${totalItems} items`;

  if (!itemsContainer) return;

  if (cart.length === 0) {
    itemsContainer.innerHTML = `
      <div class="py-16 text-center text-slate-400">
        <svg class="w-16 h-16 mx-auto mb-3 stroke-[1.2]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"/></svg>
        <p class="text-sm font-semibold text-slate-600">Your bag is currently empty</p>
        <p class="text-xs text-slate-400 mt-1">Claim lightning deals before the timer strikes zero!</p>
      </div>
    `;
    if (subtotalEl) subtotalEl.textContent = formatINR(0);
    if (discountEl) discountEl.textContent = "- " + formatINR(0);
    if (careEl) careEl.textContent = "+ " + formatINR(0);
    if (totalEl) totalEl.textContent = formatINR(0);
    return;
  }

  const subtotal = cart.reduce((sum, item) => sum + (item.flashPrice * item.quantity), 0);
  let couponDiscount = 0;
  if (appliedCoupon === "FLASH10") {
    couponDiscount = Math.round(subtotal * 0.10);
  } else if (appliedCoupon === "ESTORE2000" && subtotal >= 20000) {
    couponDiscount = 2000;
  }

  const careTotal = addEstoreCare ? 2499 : 0;
  const netTotal = Math.max(0, subtotal - couponDiscount + careTotal);

  itemsContainer.innerHTML = `
    ${cart.map(item => `
      <div class="flex items-center gap-3 p-3 bg-white border border-slate-200 rounded-xl mb-3 shadow-sm">
        <img src="${item.image}" alt="${item.title}" class="w-16 h-16 object-cover rounded-lg flex-shrink-0" />
        <div class="flex-1 min-w-0">
          <h4 class="text-xs font-bold text-slate-900 truncate">${item.title}</h4>
          <div class="flex items-center gap-2 mt-1">
            <span class="text-sm font-mono font-bold text-slate-900">${formatINR(item.flashPrice)}</span>
            <span class="text-[11px] text-slate-400 line-through">${formatINR(item.mrp)}</span>
          </div>
          <div class="flex items-center gap-2 mt-2">
            <div class="flex items-center border border-slate-200 rounded-lg overflow-hidden bg-slate-50">
              <button onclick="updateQuantity('${item.id}', -1)" class="px-2 py-0.5 text-xs font-bold text-slate-600 hover:bg-slate-200 transition">-</button>
              <span class="px-2.5 py-0.5 text-xs font-mono font-bold text-slate-800">${item.quantity}</span>
              <button onclick="updateQuantity('${item.id}', 1)" class="px-2 py-0.5 text-xs font-bold text-slate-600 hover:bg-slate-200 transition">+</button>
            </div>
            <button onclick="removeFromCart('${item.id}')" class="text-[11px] text-rose-500 hover:text-rose-700 font-semibold transition ml-auto">
              Remove
            </button>
          </div>
        </div>
      </div>
    `).join("")}

    <!-- Estore Care+ Warranty Addon Card -->
    <div class="mt-4 p-3.5 bg-teal-50/60 border border-teal-200 rounded-xl">
      <div class="flex items-start gap-3">
        <input type="checkbox" id="estorecare-checkbox" ${addEstoreCare ? 'checked' : ''} onchange="toggleEstoreCare()" class="mt-1 rounded border-teal-400 text-teal-600 focus:ring-teal-500 w-4 h-4 cursor-pointer">
        <label for="estorecare-checkbox" class="text-xs cursor-pointer select-none">
          <span class="font-bold text-teal-950 block">Add 1-Year Estore Care+ Extended Warranty</span>
          <span class="text-[11px] text-teal-700 block mt-0.5">100% cashless repairs, genuine brand parts & free pickup (+₹2,499)</span>
        </label>
      </div>
    </div>
  `;

  if (subtotalEl) subtotalEl.textContent = formatINR(subtotal);
  if (discountEl) discountEl.textContent = "- " + formatINR(couponDiscount);
  if (careEl) careEl.textContent = "+ " + formatINR(careTotal);
  if (totalEl) totalEl.textContent = formatINR(netTotal);
}

function applyCoupon(code) {
  const input = document.getElementById("coupon-input");
  const promoCode = (code || (input ? input.value : "")).trim().toUpperCase();

  if (promoCode === "FLASH10") {
    appliedCoupon = "FLASH10";
    showToast("Coupon Applied!", "10% Flash Discount applied to your order.");
  } else if (promoCode === "ESTORE2000") {
    appliedCoupon = "ESTORE2000";
    showToast("Coupon Applied!", "Flat ₹2,000 Discount applied on your basket.");
  } else if (promoCode === "FREESHIP") {
    appliedCoupon = "FREESHIP";
    showToast("Coupon Applied!", "Free Express 2-Hour Delivery unlocked.");
  } else {
    showToast("Invalid Promo Code", "Try FLASH10 or ESTORE2000 for instant discount.", "error");
    return;
  }
  updateCartUI();
}

function toggleCart(open = true) {
  const backdrop = document.getElementById("cart-drawer-backdrop");
  const panel = document.getElementById("cart-drawer-panel");
  if (!backdrop || !panel) return;

  if (open) {
    backdrop.classList.add("open");
    panel.classList.add("open");
    updateCartUI();
  } else {
    backdrop.classList.remove("open");
    panel.classList.remove("open");
  }
}

function buyNow(productId) {
  const product = PRODUCTS_DATA.find(p => p.id === productId);
  if (!product) return;

  const existing = cart.find(i => i.id === productId);
  if (!existing) {
    cart.push({ ...product, quantity: 1 });
  }
  updateCartUI();
  openCheckout();
}

// Quick View Modal with Variant Selector & Gallery
function openQuickView(productId) {
  const product = PRODUCTS_DATA.find(p => p.id === productId);
  if (!product) return;

  currentQuickViewProduct = product;
  selectedVariantIndex = 0;

  const modal = document.getElementById("quickview-modal");
  const content = document.getElementById("quickview-content");
  if (!modal || !content) return;

  renderQuickViewModalContent(product);
  modal.classList.add("open");
}

function renderQuickViewModalContent(product) {
  const content = document.getElementById("quickview-content");
  const currentVariant = product.variants ? product.variants[selectedVariantIndex] : null;
  const activePrice = currentVariant ? currentVariant.price : product.flashPrice;
  const activeMrp = currentVariant ? currentVariant.mrp : product.mrp;
  const savings = activeMrp - activePrice;

  content.innerHTML = `
    <div class="grid grid-cols-1 md:grid-cols-2 gap-6 p-6">
      <!-- Left Column: Gallery -->
      <div class="flex flex-col items-center justify-between bg-slate-50 p-4 rounded-2xl border border-slate-200">
        <div class="w-full aspect-square overflow-hidden rounded-xl bg-slate-100">
          <img id="qv-main-image" src="${product.image}" alt="${product.title}" class="w-full h-full object-cover" />
        </div>
        
        <!-- Gallery Thumbnails -->
        ${product.gallery && product.gallery.length > 1 ? `
          <div class="flex gap-2 mt-4">
            ${product.gallery.map((img, i) => `
              <button onclick="document.getElementById('qv-main-image').src='${img}'" class="w-12 h-12 rounded-lg border border-slate-200 overflow-hidden hover:border-teal-600 transition">
                <img src="${img}" class="w-full h-full object-cover" />
              </button>
            `).join("")}
          </div>
        ` : ''}

        <div class="mt-4 flex flex-wrap items-center justify-center gap-2">
          <span class="px-2.5 py-1 rounded text-xs font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
            100% Genuine Brand Seal
          </span>
          <span class="px-2.5 py-1 rounded text-xs font-bold bg-blue-50 text-blue-800 border border-blue-200">
            2-Hour Express Delivery
          </span>
        </div>
      </div>

      <!-- Right Column: Details -->
      <div class="flex flex-col justify-between">
        <div>
          <div class="flex items-center justify-between mb-2">
            <span class="text-xs font-bold text-teal-700 bg-teal-50 px-2.5 py-0.5 rounded-full border border-teal-200">
              ${product.badge}
            </span>
            <span class="text-xs font-bold text-amber-700 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
              ${product.rating} ★ (${product.reviewCount} Ratings)
            </span>
          </div>

          <h2 class="text-lg font-bold text-slate-900 leading-snug mb-2">${product.title}</h2>
          <p class="text-xs text-slate-600 mb-4 leading-relaxed">${product.overview}</p>

          <!-- Storage / Configuration Selector -->
          ${product.variants && product.variants.length > 1 ? `
            <div class="mb-4">
              <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1.5">Select Configuration</label>
              <div class="flex flex-wrap gap-2">
                ${product.variants.map((v, i) => `
                  <button 
                    onclick="selectVariant(${i})"
                    class="px-3 py-1.5 rounded-lg text-xs font-bold border transition ${selectedVariantIndex === i ? 'border-teal-600 bg-teal-50 text-teal-900' : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'}"
                  >
                    ${v.name}
                  </button>
                `).join("")}
              </div>
            </div>
          ` : ''}

          <!-- Color Swatches -->
          ${product.colors ? `
            <div class="mb-4">
              <label class="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1">Color Options</label>
              <div class="flex items-center gap-2">
                ${product.colors.map(c => `
                  <span class="px-2.5 py-1 text-[11px] font-semibold bg-slate-100 text-slate-700 rounded-md border border-slate-200">${c}</span>
                `).join("")}
              </div>
            </div>
          ` : ''}

          <!-- Price Box -->
          <div class="p-3.5 bg-slate-50 rounded-xl border border-slate-200 mb-4">
            <div class="flex items-baseline gap-3">
              <span class="text-2xl font-extrabold text-slate-900 font-mono">${formatINR(activePrice)}</span>
              <span class="text-sm text-slate-400 line-through font-mono">${formatINR(activeMrp)}</span>
              <span class="text-xs font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded">SAVE ${product.discountPercent}%</span>
            </div>
            <div class="text-xs text-emerald-600 font-semibold mt-1">
              You Save ${formatINR(savings)} + ${product.bankOffer}
            </div>
            <div class="text-[11px] text-slate-500 mt-1.5 flex items-center gap-1">
              <svg class="w-3.5 h-3.5 text-teal-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
              ${product.emiText}
            </div>
          </div>

          <!-- Specs Table -->
          <div class="space-y-1 mb-4 text-xs">
            <h4 class="font-bold text-slate-900 text-xs uppercase tracking-wider mb-2">Technical Specifications</h4>
            ${Object.entries(product.specs).map(([key, val]) => `
              <div class="flex justify-between py-1 border-b border-slate-100">
                <span class="text-slate-500 font-medium">${key}</span>
                <span class="text-slate-900 font-bold text-right">${val}</span>
              </div>
            `).join("")}
          </div>

          <!-- Customer Review Highlight -->
          ${product.reviews && product.reviews.length > 0 ? `
            <div class="p-3 bg-white border border-slate-200 rounded-xl mb-4">
              <div class="flex items-center justify-between text-[11px] mb-1">
                <span class="font-bold text-slate-900">${product.reviews[0].author} (${product.reviews[0].city})</span>
                <span class="text-amber-500 font-bold">${product.reviews[0].rating} ★ Verified Buyer</span>
              </div>
              <p class="text-xs text-slate-600 italic">"${product.reviews[0].comment}"</p>
            </div>
          ` : ''}
        </div>

        <!-- Action Row -->
        <div class="pt-4 border-t border-slate-200 grid grid-cols-2 gap-3">
          <button 
            onclick="addToCart('${product.id}'); closeQuickView();"
            class="w-full py-3 bg-white border border-slate-300 hover:border-slate-800 text-slate-800 font-bold rounded-xl text-xs transition"
          >
            Add to Bag
          </button>
          <button 
            onclick="closeQuickView(); buyNow('${product.id}');"
            class="w-full py-3 bg-teal-600 hover:bg-teal-700 text-white font-extrabold rounded-xl text-xs transition shadow-md shadow-teal-600/20"
          >
            ⚡ Express Buy Now
          </button>
        </div>
      </div>
    </div>
  `;
}

function selectVariant(index) {
  selectedVariantIndex = index;
  if (currentQuickViewProduct) {
    renderQuickViewModalContent(currentQuickViewProduct);
  }
}

function closeQuickView() {
  const modal = document.getElementById("quickview-modal");
  if (modal) modal.classList.remove("open");
}

// Checkout & 3D Secure Payment Simulator
function openCheckout() {
  if (cart.length === 0) {
    showToast("Cart Empty", "Please add items to your cart before proceeding to checkout.", "error");
    return;
  }
  saveCartState();
  window.location.href = "checkout.html";
}

function closeCheckout() {
  const modal = document.getElementById("checkout-modal");
  if (modal) modal.classList.remove("open");
}

function autofillDemoCheckout() {
  document.getElementById("cust-name").value = "Aarav Sharma";
  document.getElementById("cust-phone").value = "+91 98765 43210";
  document.getElementById("cust-email").value = "aarav.sharma@example.com";
  document.getElementById("cust-address").value = "Flat 802, Highline Crest, Bandra West";
  document.getElementById("cust-city").value = "Mumbai";
  document.getElementById("cust-pincode").value = deliveryPincode || "400001";
  showToast("Saved Address Loaded", "Mumbai express delivery address filled.");
}

function handlePaymentModeChange(mode) {
  const upiBox = document.getElementById("payment-upi-details");
  const cardBox = document.getElementById("payment-card-details");
  const emiBox = document.getElementById("payment-emi-details");

  if (upiBox) upiBox.style.display = mode === "upi" ? "block" : "none";
  if (cardBox) cardBox.style.display = mode === "card" ? "block" : "none";
  if (emiBox) emiBox.style.display = mode === "emi" ? "block" : "none";
}

function submitCheckout(e) {
  if (e) e.preventDefault();
  const name = document.getElementById("cust-name").value || "Aarav Sharma";
  const mode = document.querySelector('input[name="pay-mode"]:checked')?.value || "upi";

  if (mode === "card") {
    // Open 3D Secure OTP Modal simulation
    openOtpModal(name);
    return;
  }

  completeOrder(name, mode.toUpperCase());
}

function openOtpModal(name) {
  const modal = document.getElementById("otp-modal");
  if (!modal) return;
  modal.classList.add("open");
  showToast("Bank OTP Dispatched", "OTP 849201 sent to your registered mobile.");
}

function autofillOtp() {
  const input = document.getElementById("otp-input-field");
  if (input) input.value = "849201";
}

function verifyOtpAndComplete() {
  const modal = document.getElementById("otp-modal");
  if (modal) modal.classList.remove("open");
  const name = document.getElementById("cust-name").value || "Aarav Sharma";
  completeOrder(name, "CREDIT CARD (3D SECURE VERIFIED)");
}

function completeOrder(name, paymentMethod) {
  const orderRef = "ES-FLASH-" + Math.floor(10000 + Math.random() * 90000);
  const hub = METRO_HUBS[deliveryPincode] || { city: "Mumbai", store: "Estore Regional Fulfillment Center" };

  lastCreatedOrder = {
    ref: orderRef,
    customerName: name,
    pincode: deliveryPincode,
    storeHub: hub.store,
    items: [...cart],
    total: document.getElementById("cart-total")?.textContent || "₹1,19,990",
    paymentMethod: paymentMethod,
    status: "Packing",
    date: new Date().toLocaleDateString("en-IN", { day: 'numeric', month: 'short', year: 'numeric' })
  };

  try {
    const existing = JSON.parse(localStorage.getItem("estore_orders") || "[]");
    existing.unshift({
      ref: orderRef,
      customer: name,
      pincode: deliveryPincode,
      items: cart.map(i => `${i.title} (×${i.quantity})`).join(", "),
      total: parseInt((lastCreatedOrder.total || "0").replace(/[^0-9]/g, ""), 10) || 0,
      payment: paymentMethod,
      status: "Packing",
      date: lastCreatedOrder.date
    });
    localStorage.setItem("estore_orders", JSON.stringify(existing));
  } catch {}

  closeCheckout();
  openReceipt(lastCreatedOrder);
  cart = [];
  updateCartUI();
}

function openReceipt(order) {
  const modal = document.getElementById("receipt-modal");
  const content = document.getElementById("receipt-content");
  if (!modal || !content) return;

  content.innerHTML = `
    <div class="text-center p-6 sm:p-8">
      <div class="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200 mx-auto flex items-center justify-center mb-4">
        <svg class="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7"/></svg>
      </div>

      <span class="inline-block px-3 py-1 rounded-full text-xs font-extrabold bg-emerald-100 text-emerald-800 uppercase tracking-wider mb-2">
        Flash Order Confirmed
      </span>
      <h2 class="text-2xl font-extrabold text-slate-900 mb-1">Thank You, ${order.customerName}!</h2>
      <p class="text-xs text-slate-500 mb-6">Your electronics order is being packed at Estore Express Fulfillment Center.</p>

      <!-- Live Order Stepper Timeline -->
      <div class="bg-slate-50 border border-slate-200 rounded-xl p-4 mb-6 text-left">
        <div class="text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-3">Live Order Tracking</div>
        <div class="flex items-center justify-between text-xs relative">
          <div class="flex flex-col items-center">
            <span class="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px] font-bold">✓</span>
            <span class="text-[10px] font-bold text-slate-800 mt-1">Placed</span>
          </div>
          <div class="flex-1 h-0.5 bg-emerald-500 mx-2"></div>
          <div class="flex flex-col items-center">
            <span class="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center text-[10px] font-bold animate-pulse">✓</span>
            <span class="text-[10px] font-bold text-emerald-700 mt-1">Packing</span>
          </div>
          <div class="flex-1 h-0.5 bg-slate-200 mx-2"></div>
          <div class="flex flex-col items-center opacity-40">
            <span class="w-6 h-6 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center text-[10px] font-bold">3</span>
            <span class="text-[10px] font-medium text-slate-600 mt-1">Dispatched</span>
          </div>
          <div class="flex-1 h-0.5 bg-slate-200 mx-2"></div>
          <div class="flex flex-col items-center opacity-40">
            <span class="w-6 h-6 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center text-[10px] font-bold">4</span>
            <span class="text-[10px] font-medium text-slate-600 mt-1">Delivery</span>
          </div>
        </div>
      </div>

      <!-- Receipt Box -->
      <div class="p-4 bg-slate-50 border border-slate-200 rounded-xl text-left text-xs mb-6 font-mono space-y-1.5">
        <div class="flex justify-between py-1 border-b border-slate-200">
          <span class="text-slate-500">Order ID:</span>
          <span class="font-bold text-slate-900">${order.ref}</span>
        </div>
        <div class="flex justify-between py-1 border-b border-slate-200">
          <span class="text-slate-500">Courier Tracking:</span>
          <span class="font-bold text-teal-700">BLUEDART-CR-${Math.floor(100000 + Math.random() * 900000)}</span>
        </div>
        <div class="flex justify-between py-1 border-b border-slate-200">
          <span class="text-slate-500">Express Delivery:</span>
          <span class="font-bold text-slate-800">Tomorrow by 2:00 PM (PIN ${order.pincode})</span>
        </div>
        <div class="flex justify-between py-1 border-b border-slate-200">
          <span class="text-slate-500">Dispatched From:</span>
          <span class="font-bold text-slate-800">${order.storeHub}</span>
        </div>
        <div class="flex justify-between py-1">
          <span class="text-slate-500">Paid Amount:</span>
          <span class="font-bold text-emerald-600">${order.total} (${order.paymentMethod})</span>
        </div>
      </div>

      <!-- Action Buttons -->
      <div class="grid grid-cols-2 gap-3">
        <button onclick="printTaxInvoice()" class="py-3 bg-white border border-slate-300 hover:border-slate-800 text-slate-800 font-bold rounded-xl text-xs transition flex items-center justify-center gap-1.5">
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"/></svg>
          Print Tax Invoice
        </button>
        <button onclick="closeReceipt()" class="py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs transition">
          Continue Shopping
        </button>
      </div>
    </div>
  `;

  modal.classList.add("open");
}

function closeReceipt() {
  const modal = document.getElementById("receipt-modal");
  if (modal) modal.classList.remove("open");
}

function printTaxInvoice() {
  if (!lastCreatedOrder) return;
  window.print();
}

// Live Search with Instant Suggestions
function setupSearch() {
  const input = document.getElementById("search-input");
  const dropdown = document.getElementById("search-dropdown");
  if (!input || !dropdown) return;

  input.addEventListener("input", (e) => {
    searchQuery = e.target.value.trim();
    renderProducts();

    if (searchQuery.length > 0) {
      const matches = PRODUCTS_DATA.filter(p => 
        p.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
        p.brand.toLowerCase().includes(searchQuery.toLowerCase())
      ).slice(0, 4);

      dropdown.innerHTML = `
        <div class="p-2 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100">Matching Flash Deals</div>
        ${matches.length > 0 ? matches.map(m => `
          <div onclick="openQuickView('${m.id}'); dropdown.classList.add('hidden');" class="p-2.5 hover:bg-slate-50 rounded-lg flex items-center gap-3 cursor-pointer transition">
            <img src="${m.image}" class="w-8 h-8 object-cover rounded bg-slate-100" />
            <div class="flex-1 min-w-0">
              <p class="text-xs font-bold text-slate-900 truncate">${m.title}</p>
              <span class="text-[11px] font-mono font-bold text-teal-700">${formatINR(m.flashPrice)}</span>
              <span class="text-[10px] text-slate-400 line-through ml-1">${formatINR(m.mrp)}</span>
            </div>
            <span class="text-[10px] font-bold text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded">SAVE ${m.discountPercent}%</span>
          </div>
        `).join("") : `<div class="p-4 text-xs text-slate-500 text-center">No instant matches found.</div>`}
      `;
      dropdown.classList.remove("hidden");
    } else {
      dropdown.classList.add("hidden");
    }
  });

  // Hide dropdown on outside click
  document.addEventListener("click", (e) => {
    if (!input.contains(e.target) && !dropdown.contains(e.target)) {
      dropdown.classList.add("hidden");
    }
  });
}

// Theme, Wishlist & Orders Upgrades
function applyStoredTheme() {
  try {
    if (localStorage.getItem("estore_theme") === "dark") {
      document.documentElement.setAttribute("data-theme", "dark");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
  } catch {}
}

function toggleTheme() {
  const isDark = document.documentElement.getAttribute("data-theme") === "dark";
  if (isDark) {
    document.documentElement.removeAttribute("data-theme");
    try { localStorage.setItem("estore_theme", "light"); } catch {}
  } else {
    document.documentElement.setAttribute("data-theme", "dark");
    try { localStorage.setItem("estore_theme", "dark"); } catch {}
  }
}

function getWishlist() {
  try { return JSON.parse(localStorage.getItem("estore_wishlist") || "[]"); } catch { return []; }
}

function updateWishlistBadge() {
  const badge = document.getElementById("wishlist-badge");
  const count = getWishlist().length;
  if (!badge) return;
  badge.textContent = count;
  badge.style.display = count > 0 ? "flex" : "none";
}

function toggleWishlist(productId) {
  let list = getWishlist();
  if (list.includes(productId)) {
    list = list.filter(id => id !== productId);
    showToast("Removed from Saved", "Item removed from your saved deals.");
  } else {
    list.push(productId);
    showToast("Saved Deal", "Added to your saved deals.");
  }
  try { localStorage.setItem("estore_wishlist", JSON.stringify(list)); } catch {}
  updateWishlistBadge();
  renderProducts();
}

function openWishlistModal() {
  const modal = document.getElementById("wishlist-modal");
  const body = document.getElementById("wishlist-modal-body");
  if (!modal || !body) return;
  const list = getWishlist();
  const savedItems = products.filter(p => list.includes(p.id));
  body.innerHTML = savedItems.length
    ? savedItems.map(p => `
      <div class="flex items-center gap-3 p-3 rounded-xl border border-slate-200 bg-slate-50">
        <img src="${p.image}" alt="${p.title}" class="w-14 h-14 object-cover rounded-lg border border-slate-200">
        <div class="flex-1 min-w-0">
          <div class="text-xs font-bold text-slate-900 truncate">${p.title}</div>
          <div class="text-xs font-mono font-extrabold text-teal-600 mt-0.5">${formatINR(p.flashPrice)} <span class="text-slate-400 line-through font-normal">${formatINR(p.mrp)}</span></div>
        </div>
        <button onclick="addToCart('${p.id}', event); closeWishlistModal();" class="px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-[11px] font-bold">Add</button>
        <button onclick="toggleWishlist('${p.id}'); openWishlistModal();" class="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg text-xs font-bold">✕</button>
      </div>
    `).join("")
    : `<div class="text-center py-8 text-xs text-slate-500">No saved deals yet. Tap the heart on any product to bookmark it.</div>`;
  modal.classList.add("open");
}

function closeWishlistModal() {
  document.getElementById("wishlist-modal")?.classList.remove("open");
}

function openOrdersModal() {
  const modal = document.getElementById("orders-modal");
  const body = document.getElementById("orders-modal-body");
  if (!modal || !body) return;
  let orders = [];
  try { orders = JSON.parse(localStorage.getItem("estore_orders") || "[]"); } catch {}
  body.innerHTML = orders.length
    ? orders.map(o => `
      <div class="p-3.5 rounded-xl border border-slate-200 bg-slate-50 space-y-1.5">
        <div class="flex items-center justify-between">
          <span class="font-mono text-xs font-extrabold text-slate-900">${o.ref}</span>
          <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-emerald-100 text-emerald-800">${o.status || 'Confirmed'}</span>
        </div>
        <div class="text-xs text-slate-600">${o.items}</div>
        <div class="flex items-center justify-between text-[11px] text-slate-500 pt-1">
          <span>${o.date || 'Today'} · ${o.payment || ''}</span>
          <span class="font-mono font-bold text-slate-900">${typeof o.total === 'number' ? formatINR(o.total) : o.total}</span>
        </div>
      </div>
    `).join("")
    : `<div class="text-center py-8 text-xs text-slate-500">No orders placed yet. Complete a flash checkout to track it here.</div>`;
  modal.classList.add("open");
}

function closeOrdersModal() {
  document.getElementById("orders-modal")?.classList.remove("open");
}

// Initialize on Load
document.addEventListener("DOMContentLoaded", () => {
  applyStoredTheme();
  loadCartState();
  updateCartUI();
  updateWishlistBadge();
  setupCategories();
  renderProducts();
  setupSearch();
  startCountdown();
  startSocialProof();

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeQuickView();
      closeCheckout();
      closeReceipt();
      closeCompareModal();
      closePincodeModal();
      closeWishlistModal();
      closeOrdersModal();
      toggleCart(false);
    }
  });
});
