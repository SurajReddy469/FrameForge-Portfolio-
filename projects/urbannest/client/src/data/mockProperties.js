const u = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1200&q=80`;

export const initialMockProperties = [
  {
    _id: "prop-101",
    title: "The Skyline Penthouse & Sky Terrace",
    tagline: "Double-height glass triplex overlooking Cyberabad's green horizon",
    description:
      "Spanning the top two levels of an award-winning tower in Hitec City, this four-bedroom penthouse pairs book-matched Statuario marble with full-height acoustic glazing. A private elevator opens directly into a sun-lit foyer leading to a wraparound sky terrace, plunge deck, and bespoke Italian culinary studio.",
    price: 38500000,
    propertyType: "Penthouse",
    purpose: "For Sale",
    address: {
      street: "Hitec City Blvd, Phase 2",
      city: "Hyderabad",
      state: "Telangana",
      zipCode: "500081",
      country: "India"
    },
    specs: {
      bedrooms: 4,
      bathrooms: 5,
      areaSqFt: 4650,
      parkingSpaces: 3,
      yearBuilt: 2024
    },
    details: {
      carpetAreaSqFt: 3580,
      floorInfo: "28th & 29th of 30 Floors",
      facing: "North-East",
      furnishing: "Semi-Furnished",
      possessionStatus: "Ready to Move",
      reraId: "P02400005182",
      maintenanceMonthly: 24500,
      developer: "Aurelia Skyworks Estates",
      architecturalStyle: "Contemporary Glass & Travertine"
    },
    amenities: [
      "Private Terrace Deck",
      "Smart Home Automation",
      "Infinity Pool",
      "Clubhouse & Gym",
      "24/7 Concierge",
      "High-Speed Elevators",
      "Private Lift Foyer",
      "EV Charging Bay"
    ],
    images: [
      u("1600596542815-ffad4c1539a9"),
      u("1600607687939-ce8a6c25118c"),
      u("1600566753190-17f0baa2a6c3"),
      u("1600566752355-35792bedcfea"),
      u("1560185007-cde436f6a4d0"),
      u("1600585154363-67eb9e2e2099")
    ],
    gallery: [
      { url: u("1600596542815-ffad4c1539a9"), label: "Skyline Penthouse Facade", room: "Exterior" },
      { url: u("1600607687939-ce8a6c25118c"), label: "Double-Height Salon", room: "Living Room" },
      { url: u("1600566753190-17f0baa2a6c3"), label: "Open Dining & Lounge", room: "Dining" },
      { url: u("1600566752355-35792bedcfea"), label: "Bespoke Marble Kitchen", room: "Kitchen" },
      { url: u("1560185007-cde436f6a4d0"), label: "Corner Primary Suite", room: "Master Bedroom" },
      { url: u("1600585154363-67eb9e2e2099"), label: "Private Sky Plunge Deck", room: "Terrace" }
    ],
    connectivity: [
      { category: "Transit", name: "Raidurg Metro Station", detail: "5 Mins Drive (1.4 km)" },
      { category: "Airport", name: "Rajiv Gandhi Intl Airport", detail: "32 Mins via ORR" },
      { category: "Healthcare", name: "Medicover & AIG Hospitals", detail: "8 Mins Drive" },
      { category: "Education", name: "Oakridge & CHIREC Intl", detail: "12 Mins Drive" },
      { category: "Business", name: "Mindspace & Knowledge City", detail: "4 Mins Walk" },
      { category: "Lifestyle", name: "Inorbit Mall & Fine Dining", detail: "6 Mins Drive" }
    ],
    advisor: {
      name: "Aditya Vardhan",
      role: "Senior Director, Hyderabad Residences",
      phone: "+91 98490 41200",
      email: "aditya.vardhan@urbannest.in",
      rating: 4.9,
      closedDeals: 38,
      experience: "11 Years"
    },
    featured: true,
    status: "Available",
    createdAt: "2026-11-28T09:30:00.000Z"
  },
  {
    _id: "prop-102",
    title: "Serene Meadow Modernist Villa",
    tagline: "Private 6,200 sq ft limestone sanctuary with courtyard lap pool",
    description:
      "Set along a quiet tree-lined lane in Jubilee Hills, this five-bedroom modernist villa centers around a sunlit interior courtyard and temperature-controlled lap pool. Retractable teak-framed glass partitions merge the formal living pavilion with manicured zen gardens and an acoustic home screening room.",
    price: 52000000,
    propertyType: "Villa",
    purpose: "For Sale",
    address: {
      street: "Jubilee Hills, Road No. 36",
      city: "Hyderabad",
      state: "Telangana",
      zipCode: "500033",
      country: "India"
    },
    specs: {
      bedrooms: 5,
      bathrooms: 6,
      areaSqFt: 6200,
      parkingSpaces: 4,
      yearBuilt: 2023
    },
    details: {
      carpetAreaSqFt: 4920,
      floorInfo: "Ground + 2 Private Levels",
      facing: "East",
      furnishing: "Fully Furnished",
      possessionStatus: "Ready to Move",
      reraId: "P02500004819",
      maintenanceMonthly: 18000,
      developer: "Veranda Atelier Homes",
      architecturalStyle: "Tropical Modernist Limestone"
    },
    amenities: [
      "Private Swimming Pool",
      "Landscaped Zen Garden",
      "Home Theater Room",
      "Solar Powered System",
      "Modular Italian Kitchen",
      "CCTV & Smart Security",
      "Staff Quarters",
      "Rainwater Harvesting"
    ],
    images: [
      u("1613490493576-7fde63acd811"),
      u("1600585154526-990dced4db0d"),
      u("1512917774080-9991f1c4c750"),
      u("1600573472591-ee6b68d14c68"),
      u("1600566753086-00f18fb6b3ea"),
      u("1505693416388-ac5ce068fe85")
    ],
    gallery: [
      { url: u("1613490493576-7fde63acd811"), label: "Twilight Pool Pavilion", room: "Exterior" },
      { url: u("1600585154526-990dced4db0d"), label: "Courtyard Garden Terrace", room: "Courtyard" },
      { url: u("1512917774080-9991f1c4c750"), label: "Cantilevered Sun Deck", room: "Poolside" },
      { url: u("1600573472591-ee6b68d14c68"), label: "Sculptural Atrium Staircase", room: "Foyer" },
      { url: u("1600566753086-00f18fb6b3ea"), label: "Chef's Culinary Island", room: "Kitchen" },
      { url: u("1505693416388-ac5ce068fe85"), label: "Master Garden Suite", room: "Bedroom" }
    ],
    connectivity: [
      { category: "Transit", name: "Jubilee Hills Check Post Metro", detail: "4 Mins Drive (1.1 km)" },
      { category: "Airport", name: "Rajiv Gandhi Intl Airport", detail: "38 Mins via Expressway" },
      { category: "Healthcare", name: "Apollo Hospitals Jubilee Hills", detail: "6 Mins Drive" },
      { category: "Education", name: "Jubilee Hills Public School", detail: "7 Mins Drive" },
      { category: "Lifestyle", name: "KBR National Park Trail", detail: "5 Mins Walk" },
      { category: "Dining", name: "Road No. 45 Café District", detail: "4 Mins Drive" }
    ],
    advisor: {
      name: "Aditya Vardhan",
      role: "Senior Director, Hyderabad Residences",
      phone: "+91 98490 41200",
      email: "aditya.vardhan@urbannest.in",
      rating: 4.9,
      closedDeals: 38,
      experience: "11 Years"
    },
    featured: true,
    status: "Available",
    createdAt: "2026-11-26T11:15:00.000Z"
  },
  {
    _id: "prop-103",
    title: "Minimalist Loft at Indiranagar",
    tagline: "Scandinavian-crafted residence steps from 100 Feet Road",
    description:
      "Designed for design-conscious executives and founders, this two-bedroom corner loft in Indiranagar pairs raw lime-washed walls with warm white oak joinery. Enjoy a private leafy sit-out overlooking rain trees, dedicated fiber workstation alcove, and effortless walking access to Bengaluru's premier dining corridor.",
    price: 65000,
    propertyType: "Apartment",
    purpose: "For Rent",
    address: {
      street: "100 Feet Road, 12th Main",
      city: "Bengaluru",
      state: "Karnataka",
      zipCode: "560038",
      country: "India"
    },
    specs: {
      bedrooms: 2,
      bathrooms: 2,
      areaSqFt: 1450,
      parkingSpaces: 1,
      yearBuilt: 2022
    },
    details: {
      carpetAreaSqFt: 1180,
      floorInfo: "4th of 6 Floors",
      facing: "North",
      furnishing: "Fully Furnished",
      possessionStatus: "Immediate Lease",
      reraId: "PRM/KA/RERA/1251/446",
      maintenanceMonthly: 6500,
      developer: "Brickline Urban Collective",
      architecturalStyle: "Nordic Brick & Oak Loft"
    },
    amenities: [
      "Balcony with Greenery",
      "High-Speed Wi-Fi Ready",
      "Covered Car Parking",
      "24/7 Power Backup",
      "Gated Community",
      "Dedicated Study Nook"
    ],
    images: [
      u("1502672260266-1c1ef2d93688"),
      u("1560448204-e02f11c3d0e2"),
      u("1522708323590-d24dbb6b0267"),
      u("1600585152220-90363fe7e115"),
      u("1560185893-a55cbc8c57e8"),
      u("1616486338812-3dadae4b4ace")
    ],
    gallery: [
      { url: u("1502672260266-1c1ef2d93688"), label: "Sun-Lit Oak Living Loft", room: "Living Room" },
      { url: u("1560448204-e02f11c3d0e2"), label: "Airy Lounge & Reading Corner", room: "Lounge" },
      { url: u("1522708323590-d24dbb6b0267"), label: "Open Studio Dining", room: "Dining" },
      { url: u("1600585152220-90363fe7e115"), label: "Minimalist Matte Kitchen", room: "Kitchen" },
      { url: u("1560185893-a55cbc8c57e8"), label: "Quiet Primary Bedroom", room: "Bedroom" },
      { url: u("1616486338812-3dadae4b4ace"), label: "Curated Study & Art Wall", room: "Study" }
    ],
    connectivity: [
      { category: "Transit", name: "Indiranagar Metro Station", detail: "7 Mins Walk (600 m)" },
      { category: "Airport", name: "Kempegowda Intl Airport", detail: "45 Mins via Hebbal" },
      { category: "Healthcare", name: "Manipal Hospital Old Airport Rd", detail: "9 Mins Drive" },
      { category: "Business", name: "EGL Business Park", detail: "10 Mins Drive" },
      { category: "Lifestyle", name: "12th Main Cafés & Boutiques", detail: "2 Mins Walk" },
      { category: "Parks", name: "Domlur Tree Park", detail: "6 Mins Walk" }
    ],
    advisor: {
      name: "Meera Nair",
      role: "Lead Advisor, Bengaluru Luxury Leasing",
      phone: "+91 98452 77310",
      email: "meera.nair@urbannest.in",
      rating: 4.9,
      closedDeals: 52,
      experience: "9 Years"
    },
    featured: true,
    status: "Available",
    createdAt: "2026-11-24T14:20:00.000Z"
  },
  {
    _id: "prop-104",
    title: "Seaside Coastal Sanctuary Villa",
    tagline: "Indo-Portuguese estate 400m from Candolim shoreline",
    description:
      "Restored laterite masonry meets crisp coastal modernism in this four-bedroom Goa sanctuary. Built around a frangipani-shaded plunge pool, the residence offers deep shaded verandas, open-sky rain showers, teakwood louvers, and turnkey rental management option for seasonal retreat living.",
    price: 44000000,
    propertyType: "Villa",
    purpose: "For Sale",
    address: {
      street: "Fort Aguada Coastal Rd",
      city: "Goa",
      state: "Goa",
      zipCode: "403515",
      country: "India"
    },
    specs: {
      bedrooms: 4,
      bathrooms: 4,
      areaSqFt: 3800,
      parkingSpaces: 2,
      yearBuilt: 2021
    },
    details: {
      carpetAreaSqFt: 3150,
      floorInfo: "Ground + Veranda Pavilion",
      facing: "West (Sea Breeze)",
      furnishing: "Fully Furnished",
      possessionStatus: "Ready to Move",
      reraId: "PRGO05211340",
      maintenanceMonthly: 14000,
      developer: "Solstice Coastal Estates",
      architecturalStyle: "Indo-Portuguese Tropical"
    },
    amenities: [
      "Plunge Pool",
      "Walk to Beach",
      "Outdoor Dining Gazebo",
      "Tropical Landscaping",
      "Solar Heating",
      "Caretaker Suite"
    ],
    images: [
      u("1580587771525-78b9dba3b914"),
      u("1512915922686-57c11dde9b6b"),
      u("1576013551627-0cc20b96c2a7"),
      u("1564013799919-ab600027ffc6"),
      u("1505691938895-1758d7feb511"),
      u("1616137466211-f939a420be84")
    ],
    gallery: [
      { url: u("1580587771525-78b9dba3b914"), label: "Coastal Villa Exterior", room: "Exterior" },
      { url: u("1512915922686-57c11dde9b6b"), label: "Shaded Garden Veranda", room: "Veranda" },
      { url: u("1576013551627-0cc20b96c2a7"), label: "Frangipani Plunge Pool", room: "Pool" },
      { url: u("1564013799919-ab600027ffc6"), label: "Private Palm Lawn", room: "Garden" },
      { url: u("1505691938895-1758d7feb511"), label: "Breezy Guest Suite", room: "Bedroom" },
      { url: u("1616137466211-f939a420be84"), label: "Teak & Linen Dining Hall", room: "Dining" }
    ],
    connectivity: [
      { category: "Coastline", name: "Candolim Beach Access", detail: "5 Mins Walk (400 m)" },
      { category: "Airport", name: "Mopa International Airport", detail: "48 Mins Drive" },
      { category: "Healthcare", name: "Manipal Hospital Dona Paula", detail: "22 Mins Drive" },
      { category: "Heritage", name: "Fort Aguada Promenade", detail: "6 Mins Drive" },
      { category: "Dining", name: "Assagao & Panjim Bistros", detail: "14 Mins Drive" },
      { category: "Marina", name: "Mandovi River Yacht Club", detail: "16 Mins Drive" }
    ],
    advisor: {
      name: "Vikramaditya Dessai",
      role: "Director, Goa Coastal Villas",
      phone: "+91 98221 55090",
      email: "vikram.dessai@urbannest.in",
      rating: 4.8,
      closedDeals: 27,
      experience: "10 Years"
    },
    featured: true,
    status: "Available",
    createdAt: "2026-11-22T08:45:00.000Z"
  },
  {
    _id: "prop-105",
    title: "Azure Bay Waterfront Residence",
    tagline: "Unobstructed Arabian Sea views along Marine Drive promenade",
    description:
      "Elevated high above Queen's Necklace, this three-bedroom sea-facing apartment pairs calm acoustic glazing with custom brushed-bronze hardware and a European Gaggenau kitchen. Ideal for corporate leadership seeking turnkey elegance minutes from Nariman Point and Fort.",
    price: 180000,
    propertyType: "Apartment",
    purpose: "For Rent",
    address: {
      street: "Marine Drive Promenade",
      city: "Mumbai",
      state: "Maharashtra",
      zipCode: "400020",
      country: "India"
    },
    specs: {
      bedrooms: 3,
      bathrooms: 3,
      areaSqFt: 2200,
      parkingSpaces: 2,
      yearBuilt: 2020
    },
    details: {
      carpetAreaSqFt: 1790,
      floorInfo: "14th of 22 Floors",
      facing: "West (Arabian Sea)",
      furnishing: "Fully Furnished",
      possessionStatus: "Immediate Lease",
      reraId: "P51900028144",
      maintenanceMonthly: 22000,
      developer: "Harbourfront Heritage Estates",
      architecturalStyle: "Art Deco Modernized Tower"
    },
    amenities: [
      "Sea View Balcony",
      "Gym & Spa Access",
      "Valet Parking",
      "High-Speed Elevators",
      "Full Furnished",
      "24/7 Concierge"
    ],
    images: [
      u("1545324418-cc1a3fa10c00"),
      u("1600607687920-4e2a09cf159d"),
      u("1600566752355-35792bedcfea"),
      u("1600210491892-03d54c0aaf87"),
      u("1512918728675-ed5a9ecdebfd"),
      u("1618221195710-dd6b41faaea6")
    ],
    gallery: [
      { url: u("1545324418-cc1a3fa10c00"), label: "Promenade Tower Elevation", room: "Exterior" },
      { url: u("1600607687920-4e2a09cf159d"), label: "Marble Sea-Facing Salon", room: "Living Room" },
      { url: u("1600566752355-35792bedcfea"), label: "Gaggenau Stone Kitchen", room: "Kitchen" },
      { url: u("1600210491892-03d54c0aaf87"), label: "Minimalist Sunset Lounge", room: "Lounge" },
      { url: u("1512918728675-ed5a9ecdebfd"), label: "Oceanfront Primary Suite", room: "Bedroom" },
      { url: u("1618221195710-dd6b41faaea6"), label: "Private Gallery Entry", room: "Foyer" }
    ],
    connectivity: [
      { category: "Transit", name: "Churchgate & Coastal Road", detail: "4 Mins Drive (900 m)" },
      { category: "Airport", name: "CSMIA International Airport", detail: "35 Mins via Coastal Rd" },
      { category: "Healthcare", name: "Bombay Hospital & Sir H.N.", detail: "7 Mins Drive" },
      { category: "Business", name: "Nariman Point & Fort CBD", detail: "5 Mins Drive" },
      { category: "Education", name: "Cathedral & John Connon", detail: "8 Mins Drive" },
      { category: "Lifestyle", name: "Marine Drive Promenade", detail: "1 Min Walk" }
    ],
    advisor: {
      name: "Rhea Kapoor",
      role: "Managing Partner, South Mumbai",
      phone: "+91 98201 90440",
      email: "rhea.kapoor@urbannest.in",
      rating: 5.0,
      closedDeals: 44,
      experience: "13 Years"
    },
    featured: false,
    status: "Available",
    createdAt: "2026-11-20T16:10:00.000Z"
  },
  {
    _id: "prop-106",
    title: "Grand Horizon Executive Estate",
    tagline: "8,500 sq ft multi-level mansion overlooking DLF championship greens",
    description:
      "Positioned inside one of Delhi NCR's most coveted gated enclaves on Golf Course Road, this six-bedroom architectural estate spans three private levels with a heated indoor-outdoor pool, climate-controlled wine vault, biometric perimeter security, and tranquil fairway vistas.",
    price: 78000000,
    propertyType: "House",
    purpose: "For Sale",
    address: {
      street: "Golf Course Road, DLF Phase 5",
      city: "Delhi NCR",
      state: "Haryana",
      zipCode: "122002",
      country: "India"
    },
    specs: {
      bedrooms: 6,
      bathrooms: 7,
      areaSqFt: 8500,
      parkingSpaces: 5,
      yearBuilt: 2023
    },
    details: {
      carpetAreaSqFt: 6950,
      floorInfo: "Basement + Ground + 2 Levels",
      facing: "North-West (Fairway View)",
      furnishing: "Semi-Furnished",
      possessionStatus: "Ready to Move",
      reraId: "RC/REP/HARERA/GGM/612",
      maintenanceMonthly: 32000,
      developer: "Aravalli Signature Estates",
      architecturalStyle: "Cantilevered Concrete & Timber"
    },
    amenities: [
      "Golf Course Views",
      "Private Heated Pool",
      "Jacuzzi & Sauna",
      "Staff Quarters",
      "Smart Automation",
      "Private Wine Cellar",
      "Private Elevator"
    ],
    images: [
      u("1600585154340-be6161a56a0c"),
      u("1600573472591-ee6b68d14c68"),
      u("1600566753376-12c8ab7fb75b"),
      u("1600607687644-c7171b42498f"),
      u("1600566753151-384129cf4e3e"),
      u("1582268611958-ebfd161ef9cf")
    ],
    gallery: [
      { url: u("1600585154340-be6161a56a0c"), label: "Executive Residence Facade", room: "Exterior" },
      { url: u("1600573472591-ee6b68d14c68"), label: "Grand Reception Staircase", room: "Foyer" },
      { url: u("1600566753376-12c8ab7fb75b"), label: "Fairway Dining Pavilion", room: "Dining" },
      { url: u("1600607687644-c7171b42498f"), label: "Private Lawn & Veranda", room: "Garden" },
      { url: u("1600566753151-384129cf4e3e"), label: "Double-Volume Gallery", room: "Living Room" },
      { url: u("1582268611958-ebfd161ef9cf"), label: "Heated Lap Pool Terrace", room: "Poolside" }
    ],
    connectivity: [
      { category: "Transit", name: "Sector 53-54 Rapid Metro", detail: "4 Mins Drive (1.2 km)" },
      { category: "Airport", name: "IGI Terminal 3 Airport", detail: "24 Mins via NH-48" },
      { category: "Healthcare", name: "Medanta & Fortis Memorial", detail: "12 Mins Drive" },
      { category: "Education", name: "Lancers & Pathways Intl", detail: "9 Mins Drive" },
      { category: "Business", name: "One Horizon & Cyberhub", detail: "8 Mins Drive" },
      { category: "Club", name: "DLF Golf & Country Club", detail: "3 Mins Drive" }
    ],
    advisor: {
      name: "Kabir Malhotra",
      role: "VP, Delhi NCR Private Estates",
      phone: "+91 98110 66280",
      email: "kabir.malhotra@urbannest.in",
      rating: 4.9,
      closedDeals: 33,
      experience: "14 Years"
    },
    featured: true,
    status: "Available",
    createdAt: "2026-11-18T10:00:00.000Z"
  },
  {
    _id: "prop-107",
    title: "Banjara Crest Atelier Residence",
    tagline: "Single-floor-per-residence boutique apartment on Road No. 12",
    description:
      "With only one residence per floor, Banjara Crest delivers absolute privacy alongside sweeping views of KBR canopy. Hand-finished lime plaster walls, brushed teak flooring, and a sunlit corner veranda make this three-bedroom residence ideal for refined city living.",
    price: 24500000,
    propertyType: "Apartment",
    purpose: "For Sale",
    address: {
      street: "Road No. 12, Banjara Hills",
      city: "Hyderabad",
      state: "Telangana",
      zipCode: "500034",
      country: "India"
    },
    specs: {
      bedrooms: 3,
      bathrooms: 4,
      areaSqFt: 2680,
      parkingSpaces: 2,
      yearBuilt: 2024
    },
    details: {
      carpetAreaSqFt: 2140,
      floorInfo: "7th of 10 Floors (1 Flat/Floor)",
      facing: "East",
      furnishing: "Semi-Furnished",
      possessionStatus: "Ready to Move",
      reraId: "P02400006041",
      maintenanceMonthly: 12000,
      developer: "Crestline Boutique Spaces",
      architecturalStyle: "Warm Minimalist Concrete"
    },
    amenities: [
      "1 Residence Per Floor",
      "Wraparound Sit-Out Balcony",
      "Rooftop Fitness Lounge",
      "Solar Water Heating",
      "24/7 Security",
      "EV Charging Point"
    ],
    images: [
      u("1600210492486-724fe5c67fb0"),
      u("1600607688969-a5bfcd646154"),
      u("1556912173-3bb406ef7e77"),
      u("1600121848594-d8644e57abab"),
      u("1560185127-6ed189bf02f4"),
      u("1560185007-cde436f6a4d0")
    ],
    gallery: [
      { url: u("1600210492486-724fe5c67fb0"), label: "Timber-Toned Main Salon", room: "Living Room" },
      { url: u("1600607688969-a5bfcd646154"), label: "Evening Lounge & Study", room: "Study" },
      { url: u("1556912173-3bb406ef7e77"), label: "Light-Filled Culinary Bay", room: "Kitchen" },
      { url: u("1600121848594-d8644e57abab"), label: "Formal Seating Alcove", room: "Lounge" },
      { url: u("1560185127-6ed189bf02f4"), label: "Terrace Access Gallery", room: "Corridor" },
      { url: u("1560185007-cde436f6a4d0"), label: "East-Facing Primary Suite", room: "Bedroom" }
    ],
    connectivity: [
      { category: "Parks", name: "KBR National Park", detail: "4 Mins Drive (1.3 km)" },
      { category: "Airport", name: "Rajiv Gandhi Intl Airport", detail: "34 Mins Drive" },
      { category: "Healthcare", name: "Care & Star Hospitals", detail: "5 Mins Drive" },
      { category: "Education", name: "Gitanjali & Meridian Schools", detail: "6 Mins Drive" },
      { category: "Lifestyle", name: "GVK One & City Center", detail: "8 Mins Drive" },
      { category: "Transit", name: "Panjagutta Metro", detail: "9 Mins Drive" }
    ],
    advisor: {
      name: "Aditya Vardhan",
      role: "Senior Director, Hyderabad Residences",
      phone: "+91 98490 41200",
      email: "aditya.vardhan@urbannest.in",
      rating: 4.9,
      closedDeals: 38,
      experience: "11 Years"
    },
    featured: false,
    status: "Available",
    createdAt: "2026-11-16T12:00:00.000Z"
  },
  {
    _id: "prop-108",
    title: "Lavelle Courtyard Heritage House",
    tagline: "Rare central Bengaluru bungalow surrounded by heritage rain trees",
    description:
      "Nestled off Lavelle Road just minutes from Cubbon Park, this four-bedroom independent house preserves classic Bengaluru bungalow proportions updated with modern steel skylights, landscaped side courts, and passive cross-ventilation.",
    price: 64000000,
    propertyType: "House",
    purpose: "For Sale",
    address: {
      street: "Walton Road, Lavelle Enclave",
      city: "Bengaluru",
      state: "Karnataka",
      zipCode: "560001",
      country: "India"
    },
    specs: {
      bedrooms: 4,
      bathrooms: 5,
      areaSqFt: 4900,
      parkingSpaces: 3,
      yearBuilt: 2022
    },
    details: {
      carpetAreaSqFt: 4100,
      floorInfo: "Ground + Upper Pavilion",
      facing: "North-East",
      furnishing: "Semi-Furnished",
      possessionStatus: "Ready to Move",
      reraId: "PRM/KA/RERA/1251/882",
      maintenanceMonthly: 15000,
      developer: "Canopy Architectural Guild",
      architecturalStyle: "Heritage Bungalow Revival"
    },
    amenities: [
      "Private Skylit Courtyard",
      "Heritage Rain-Tree Lawn",
      "Acoustic Study Library",
      "Solar Backup Grid",
      "Staff Annex",
      "Automated Gate Security"
    ],
    images: [
      u("1570129477492-45c003edd2be"),
      u("1599427303058-f04cbcf4756f"),
      u("1600585153490-76fb20a32601"),
      u("1616486338812-3dadae4b4ace"),
      u("1556912173-3bb406ef7e77"),
      u("1505693416388-ac5ce068fe85")
    ],
    gallery: [
      { url: u("1570129477492-45c003edd2be"), label: "Bungalow Garden Frontage", room: "Exterior" },
      { url: u("1599427303058-f04cbcf4756f"), label: "Veranda & Lawn Approach", room: "Porch" },
      { url: u("1600585153490-76fb20a32601"), label: "Warm Timber Pavilion", room: "Deck" },
      { url: u("1616486338812-3dadae4b4ace"), label: "Library & Formal Living", room: "Living Room" },
      { url: u("1556912173-3bb406ef7e77"), label: "Skylit Kitchen Studio", room: "Kitchen" },
      { url: u("1505693416388-ac5ce068fe85"), label: "Upper Garden Suite", room: "Bedroom" }
    ],
    connectivity: [
      { category: "Parks", name: "Cubbon Park", detail: "4 Mins Walk (350 m)" },
      { category: "Transit", name: "Cubbon Park Metro", detail: "6 Mins Walk" },
      { category: "Hospitality", name: "JW Marriott & UB City", detail: "3 Mins Walk" },
      { category: "Healthcare", name: "St. Martha's & Mallya Hospital", detail: "5 Mins Drive" },
      { category: "Airport", name: "Kempegowda Intl Airport", detail: "42 Mins Drive" },
      { category: "Education", name: "Bishop Cotton Boys & Girls", detail: "4 Mins Drive" }
    ],
    advisor: {
      name: "Meera Nair",
      role: "Lead Advisor, Bengaluru Luxury Leasing",
      phone: "+91 98452 77310",
      email: "meera.nair@urbannest.in",
      rating: 4.9,
      closedDeals: 52,
      experience: "9 Years"
    },
    featured: true,
    status: "Available",
    createdAt: "2026-11-14T09:00:00.000Z"
  },
  {
    _id: "prop-109",
    title: "Worli Sea-Link Glass Penthouse",
    tagline: "Panoramas of the Bandra-Worli Sea Link from the 42nd floor",
    description:
      "Occupying half of the 42nd floor along Worli Sea Face, this five-bedroom sky residence offers 270-degree Arabian Sea vistas. Features double-glazed curtain walls, private sommelier lounge, spa bath suite, and four dedicated basement bays.",
    price: 115000000,
    propertyType: "Penthouse",
    purpose: "For Sale",
    address: {
      street: "Dr Annie Besant Rd, Worli Sea Face",
      city: "Mumbai",
      state: "Maharashtra",
      zipCode: "400018",
      country: "India"
    },
    specs: {
      bedrooms: 5,
      bathrooms: 6,
      areaSqFt: 5800,
      parkingSpaces: 4,
      yearBuilt: 2025
    },
    details: {
      carpetAreaSqFt: 4520,
      floorInfo: "42nd of 45 Floors",
      facing: "West (Sea-Link Panoramic)",
      furnishing: "Bare-Shell Designer Ready",
      possessionStatus: "Ready to Move",
      reraId: "P51900031902",
      maintenanceMonthly: 42000,
      developer: "Harbourfront Heritage Estates",
      architecturalStyle: "High-Rise Glass Cantilever"
    },
    amenities: [
      "Private Sky Deck",
      "Infinity Edge Residents Pool",
      "Private Spa & Hammam",
      "Valet Concierge",
      "Biometric Lift Lobby",
      "Helipad Access"
    ],
    images: [
      u("1600607687939-ce8a6c25118c"),
      u("1600596542815-ffad4c1539a9"),
      u("1600607687920-4e2a09cf159d"),
      u("1600566753151-384129cf4e3e"),
      u("1512918728675-ed5a9ecdebfd"),
      u("1618221195710-dd6b41faaea6")
    ],
    gallery: [
      { url: u("1600607687939-ce8a6c25118c"), label: "42nd Floor Sky Living Hall", room: "Living Room" },
      { url: u("1600596542815-ffad4c1539a9"), label: "Tower Elevation & Terrace", room: "Exterior" },
      { url: u("1600607687920-4e2a09cf159d"), label: "Book-Matched Marble Lounge", room: "Lounge" },
      { url: u("1600566753151-384129cf4e3e"), label: "Formal Banquet Gallery", room: "Dining" },
      { url: u("1512918728675-ed5a9ecdebfd"), label: "Sea-Facing Primary Suite", room: "Bedroom" },
      { url: u("1618221195710-dd6b41faaea6"), label: "Private Elevator Gallery", room: "Foyer" }
    ],
    connectivity: [
      { category: "Expressway", name: "Bandra-Worli Sea Link", detail: "3 Mins Drive" },
      { category: "Airport", name: "CSMIA International Airport", detail: "24 Mins Drive" },
      { category: "Business", name: "Lower Parel & BKC Corridor", detail: "10 Mins Drive" },
      { category: "Healthcare", name: "PD Hinduja & Jaslok", detail: "9 Mins Drive" },
      { category: "Lifestyle", name: "Four Seasons & Sea Face Walk", detail: "4 Mins Drive" },
      { category: "Transit", name: "Worli Metro Aqua Line", detail: "5 Mins Drive" }
    ],
    advisor: {
      name: "Rhea Kapoor",
      role: "Managing Partner, South Mumbai",
      phone: "+91 98201 90440",
      email: "rhea.kapoor@urbannest.in",
      rating: 5.0,
      closedDeals: 44,
      experience: "13 Years"
    },
    featured: true,
    status: "Available",
    createdAt: "2026-11-12T15:30:00.000Z"
  },
  {
    _id: "prop-110",
    title: "Koregaon Canopy Duplex",
    tagline: "Treehouse-inspired garden duplex in Lane 7, Koregaon Park",
    description:
      "Surrounded by decades-old banyan canopies in Pune's leafy Lane 7, this three-bedroom rental duplex blends double-height windows, terracotta accents, a shaded balcony garden, and quiet residential seclusion minutes from boutique studios and cafés.",
    price: 95000,
    propertyType: "Apartment",
    purpose: "For Rent",
    address: {
      street: "Lane 7, Koregaon Park",
      city: "Pune",
      state: "Maharashtra",
      zipCode: "411001",
      country: "India"
    },
    specs: {
      bedrooms: 3,
      bathrooms: 3,
      areaSqFt: 2450,
      parkingSpaces: 2,
      yearBuilt: 2021
    },
    details: {
      carpetAreaSqFt: 1960,
      floorInfo: "3rd & 4th Duplex",
      facing: "East",
      furnishing: "Fully Furnished",
      possessionStatus: "Immediate Lease",
      reraId: "P52100019440",
      maintenanceMonthly: 8500,
      developer: "Deccan Terrace Living",
      architecturalStyle: "Contemporary Garden Duplex"
    },
    amenities: [
      "Canopy Balcony Deck",
      "Double-Height Living",
      "Pet-Friendly Enclave",
      "Covered Stilt Parking",
      "100% Power Backup",
      "24/7 Guarded Gate"
    ],
    images: [
      u("1560448204-e02f11c3d0e2"),
      u("1502672260266-1c1ef2d93688"),
      u("1616137466211-f939a420be84"),
      u("1600585152220-90363fe7e115"),
      u("1505691938895-1758d7feb511"),
      u("1522708323590-d24dbb6b0267")
    ],
    gallery: [
      { url: u("1560448204-e02f11c3d0e2"), label: "Canopy Living & Lounge", room: "Living Room" },
      { url: u("1502672260266-1c1ef2d93688"), label: "Timber Mezzanine Studio", room: "Duplex" },
      { url: u("1616137466211-f939a420be84"), label: "Warm Six-Seat Dining", room: "Dining" },
      { url: u("1600585152220-90363fe7e115"), label: "Modular Utility Kitchen", room: "Kitchen" },
      { url: u("1505691938895-1758d7feb511"), label: "Leafy Guest Bedroom", room: "Bedroom" },
      { url: u("1522708323590-d24dbb6b0267"), label: "Morning Balcony Sit-Out", room: "Terrace" }
    ],
    connectivity: [
      { category: "Airport", name: "Pune International Airport", detail: "16 Mins Drive" },
      { category: "Business", name: "Kalyani Nagar & EON IT Park", detail: "12 Mins Drive" },
      { category: "Healthcare", name: "Ruby Hall & Jehangir", detail: "10 Mins Drive" },
      { category: "Parks", name: "Osho Teerth Gardens", detail: "4 Mins Walk" },
      { category: "Dining", name: "Lane 7 Bistro Strip", detail: "2 Mins Walk" },
      { category: "Transit", name: "Ruby Hall Metro Station", detail: "8 Mins Drive" }
    ],
    advisor: {
      name: "Rhea Kapoor",
      role: "Managing Partner, Maharashtra",
      phone: "+91 98201 90440",
      email: "rhea.kapoor@urbannest.in",
      rating: 5.0,
      closedDeals: 44,
      experience: "13 Years"
    },
    featured: false,
    status: "Available",
    createdAt: "2026-11-10T11:20:00.000Z"
  },
  {
    _id: "prop-111",
    title: "Cyberhub Flagship Studio & Lounge",
    tagline: "LEED-Platinum Grade-A architectural office floorplate",
    description:
      "Tailored for boutique investment funds, architecture practices, or flagship family offices in DLF Cyber City. Offers column-free 3,400 sq ft studio floorplate, acoustic glass boardroom, private executive lounge, and direct metro skybridge access.",
    price: 240000,
    propertyType: "Commercial",
    purpose: "For Rent",
    address: {
      street: "DLF Cyber City, Phase 2",
      city: "Delhi NCR",
      state: "Haryana",
      zipCode: "122002",
      country: "India"
    },
    specs: {
      bedrooms: 1,
      bathrooms: 3,
      areaSqFt: 3400,
      parkingSpaces: 6,
      yearBuilt: 2024
    },
    details: {
      carpetAreaSqFt: 2850,
      floorInfo: "11th of 18 Floors (Tower B)",
      facing: "East (Promenade)",
      furnishing: "Warm-Shell Plug & Play",
      possessionStatus: "Immediate Lease",
      reraId: "RC/REP/HARERA/GGM/704",
      maintenanceMonthly: 28000,
      developer: "Aravalli Commercial Trust",
      architecturalStyle: "LEED-Platinum Curtain Wall"
    },
    amenities: [
      "Acoustic Glass Boardroom",
      "Executive Reception Lobby",
      "6 Reserved Parking Bays",
      "Dual Fiber Redundancy",
      "100% DG Backup",
      "Skybridge Metro Access"
    ],
    images: [
      u("1497366216548-37526070297c"),
      u("1497366811353-6870744d04b2"),
      u("1486406146926-c627a92ad1ab"),
      u("1497215842964-222b430dc094"),
      u("1497366754035-f200968a6e72"),
      u("1524758631624-e2822e304c36")
    ],
    gallery: [
      { url: u("1497366216548-37526070297c"), label: "Open Architectural Studio", room: "Workspace" },
      { url: u("1497366811353-6870744d04b2"), label: "16-Seat Glass Boardroom", room: "Boardroom" },
      { url: u("1486406146926-c627a92ad1ab"), label: "Grade-A Glass Tower", room: "Exterior" },
      { url: u("1497215842964-222b430dc094"), label: "Partner Workstations", room: "Studio" },
      { url: u("1497366754035-f200968a6e72"), label: "Executive Visitor Lounge", room: "Lobby" },
      { url: u("1524758631624-e2822e304c36"), label: "Bespoke Material Bar", room: "Lounge" }
    ],
    connectivity: [
      { category: "Transit", name: "Cyber City Rapid Metro", detail: "2 Mins Walk (Skybridge)" },
      { category: "Airport", name: "IGI Terminal 3 Airport", detail: "16 Mins via NH-48" },
      { category: "Hospitality", name: "The Oberoi & Trident", detail: "5 Mins Drive" },
      { category: "Dining", name: "DLF CyberHub Promenade", detail: "3 Mins Walk" },
      { category: "Healthcare", name: "Max Hospital Sushant Lok", detail: "10 Mins Drive" },
      { category: "Banking", name: "Global Private Banking Hubs", detail: "On-Site Tower A" }
    ],
    advisor: {
      name: "Kabir Malhotra",
      role: "VP, Delhi NCR Private Estates",
      phone: "+91 98110 66280",
      email: "kabir.malhotra@urbannest.in",
      rating: 4.9,
      closedDeals: 33,
      experience: "14 Years"
    },
    featured: false,
    status: "Available",
    createdAt: "2026-11-08T13:15:00.000Z"
  },
  {
    _id: "prop-112",
    title: "Banjara Design Atelier & Boutique Hub",
    tagline: "Freehold corner commercial gallery & flagship showroom space",
    description:
      "A rare freehold commercial corner property on Road No. 12 featuring double-height street-facing glazing, monolithic travertine lobby, private rooftop terrace for client salons, and dedicated valet bay—crafted for luxury galleries, wealth studios, or flagship retail.",
    price: 49500000,
    propertyType: "Commercial",
    purpose: "For Sale",
    address: {
      street: "Road No. 12 Corner, Banjara Hills",
      city: "Hyderabad",
      state: "Telangana",
      zipCode: "500034",
      country: "India"
    },
    specs: {
      bedrooms: 1,
      bathrooms: 4,
      areaSqFt: 4100,
      parkingSpaces: 6,
      yearBuilt: 2024
    },
    details: {
      carpetAreaSqFt: 3480,
      floorInfo: "Ground Showroom + 2 Levels",
      facing: "North-East Corner",
      furnishing: "Architectural Shell",
      possessionStatus: "Ready to Move",
      reraId: "P02400006308",
      maintenanceMonthly: 16500,
      developer: "Crestline Boutique Spaces",
      architecturalStyle: "Street-Facing Glass Gallery"
    },
    amenities: [
      "Double-Height Showroom Frontage",
      "Private Rooftop Client Salon",
      "6 Valet Parking Bays",
      "Private Passenger Lift",
      "Acoustic Meeting Suite",
      "100% Power Backup"
    ],
    images: [
      u("1497366754035-f200968a6e72"),
      u("1524758631624-e2822e304c36"),
      u("1497366216548-37526070297c"),
      u("1497366811353-6870744d04b2"),
      u("1497215842964-222b430dc094"),
      u("1486406146926-c627a92ad1ab")
    ],
    gallery: [
      { url: u("1497366754035-f200968a6e72"), label: "Corner Gallery Lobby", room: "Lobby" },
      { url: u("1524758631624-e2822e304c36"), label: "Showroom Display Salon", room: "Showroom" },
      { url: u("1497366216548-37526070297c"), label: "Upper Studio Mezzanine", room: "Workspace" },
      { url: u("1497366811353-6870744d04b2"), label: "Private Client Boardroom", room: "Boardroom" },
      { url: u("1497215842964-222b430dc094"), label: "Executive Advisory Wing", room: "Office" },
      { url: u("1486406146926-c627a92ad1ab"), label: "Glass Corner Facade", room: "Exterior" }
    ],
    connectivity: [
      { category: "Road", name: "Road No. 12 Arterial Frontage", detail: "Direct Access" },
      { category: "Airport", name: "Rajiv Gandhi Intl Airport", detail: "33 Mins Drive" },
      { category: "Hospitality", name: "Taj Krishna & Park Hyatt", detail: "5 Mins Drive" },
      { category: "Healthcare", name: "Virinchi & Care Hospitals", detail: "4 Mins Drive" },
      { category: "Transit", name: "Khairatabad Metro", detail: "8 Mins Drive" },
      { category: "Business", name: "Jubilee & Somajiguda Hubs", detail: "6 Mins Drive" }
    ],
    advisor: {
      name: "Aditya Vardhan",
      role: "Senior Director, Hyderabad Residences",
      phone: "+91 98490 41200",
      email: "aditya.vardhan@urbannest.in",
      rating: 4.9,
      closedDeals: 38,
      experience: "11 Years"
    },
    featured: false,
    status: "Available",
    createdAt: "2026-11-05T14:40:00.000Z"
  }
];

export const initialMockInquiries = [
  {
    _id: "inq-1",
    property: {
      _id: "prop-101",
      title: "The Skyline Penthouse & Sky Terrace",
      price: 38500000,
      address: { city: "Hyderabad" }
    },
    name: "Anita Roy",
    email: "anita.roy@example.com",
    phone: "+91 98765 43210",
    tourType: "In-Person Tour",
    preferredDate: "2026-12-12",
    preferredTime: "11:30 AM",
    message: "Interested in scheduling a private afternoon walkthrough of the penthouse sky deck this weekend.",
    preferredContact: "Phone",
    status: "New",
    createdAt: "2026-12-08T12:15:00.000Z"
  },
  {
    _id: "inq-2",
    property: {
      _id: "prop-103",
      title: "Minimalist Loft at Indiranagar",
      price: 65000,
      address: { city: "Bengaluru" }
    },
    name: "Karthik Menon",
    email: "karthik.m@example.com",
    phone: "+91 98450 12345",
    tourType: "Virtual Video Call",
    preferredDate: "2026-12-11",
    preferredTime: "04:30 PM",
    message: "Is the Indiranagar loft available on an 11-month corporate lease starting next month?",
    preferredContact: "Email",
    status: "Contacted",
    createdAt: "2026-12-07T16:45:00.000Z"
  },
  {
    _id: "inq-3",
    property: {
      _id: "prop-109",
      title: "Worli Sea-Link Glass Penthouse",
      price: 115000000,
      address: { city: "Mumbai" }
    },
    name: "Siddharth Sanghvi",
    email: "s.sanghvi@example.com",
    phone: "+91 98204 33812",
    tourType: "In-Person Tour",
    preferredDate: "2026-12-14",
    preferredTime: "04:30 PM",
    message: "Looking to review floor plate dimensions and RERA dossier prior to site visit.",
    preferredContact: "WhatsApp",
    status: "New",
    createdAt: "2026-12-07T09:10:00.000Z"
  },
  {
    _id: "inq-4",
    property: {
      _id: "prop-104",
      title: "Seaside Coastal Sanctuary Villa",
      price: 44000000,
      address: { city: "Goa" }
    },
    name: "Elena D'Souza",
    email: "elena.dsouza@example.com",
    phone: "+91 98229 11408",
    tourType: "Virtual Video Call",
    preferredDate: "2026-12-10",
    preferredTime: "02:00 PM",
    message: "Would like a live walkthrough focusing on the veranda and outdoor plunge pool maintenance setup.",
    preferredContact: "WhatsApp",
    status: "Contacted",
    createdAt: "2026-12-06T18:30:00.000Z"
  },
  {
    _id: "inq-5",
    property: {
      _id: "prop-111",
      title: "Cyberhub Flagship Studio & Lounge",
      price: 240000,
      address: { city: "Delhi NCR" }
    },
    name: "Neha Khurana",
    email: "neha.k@example.com",
    phone: "+91 98103 77621",
    tourType: "In-Person Tour",
    preferredDate: "2026-12-09",
    preferredTime: "10:00 AM",
    message: "Evaluating 3,400 sq ft floorplates for a 22-person advisory studio. Requesting parking allocation summary.",
    preferredContact: "Phone",
    status: "Closed",
    createdAt: "2026-12-04T11:00:00.000Z"
  }
];
