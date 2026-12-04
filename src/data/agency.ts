export const AGENCY = {
  name: "Indane – Trivikrama Gas Agency",
  shortName: "Trivikrama Gas Agency",
  brand: "Indane (IndianOil)",
  tagline: "Authorized IOCL Commercial & Industrial LPG Distributor",
  address:
    "Plot No. 88, Survey No. 48, Kattedan Industrial Area, Opposite Om Sai Weigh Bridge, Kattedan, Hyderabad, Telangana – 500077",
  shortAddress: "Plot No. 88, Kattedan Industrial Area, Hyderabad – 500077",
  phone: "+91 93814 48997",
  phoneHref: "tel:+919381448997",
  whatsappNumber: "919381448997",
  email: "trivikrama.iocl@gmail.com",
  emailHref: "mailto:trivikrama.iocl@gmail.com",
  emergencyHelpline: "1906",
  hours: "Mon – Sat: 8:00 AM – 8:00 PM | Sun: Emergency & Scheduled Bulk",
  mapUrl:
    "https://www.google.com/maps/search/?api=1&query=Trivikrama+Gas+Agency+Kattedan+Industrial+Area+Hyderabad+500077",
  mapEmbedUrl:
    "https://www.google.com/maps?q=Kattedan+Industrial+Area+Hyderabad+500077&output=embed",
  ioclLocatorUrl:
    "https://locator.iocl.com/indane/indane-trivikrama-gas-agency-kattedan-industrial-area-hyderabad-209504/Home",
  serviceZones: [
    "Kattedan Industrial Area",
    "Mailardevpally",
    "Rajendranagar",
    "Shamshabad",
    "Attapur",
    "Chandrayangutta",
    "Balanagar",
    "Gaganpahad",
    "Pahadi Shareef",
    "Tukkuguda",
  ],
} as const;

export interface CylinderProduct {
  id: string;
  name: string;
  weight: string;
  category: "Commercial" | "High-Efficiency" | "Industrial" | "Bulk" | "Portable" | "Domestic";
  badge?: string;
  image: string;
  summary: string;
  idealFor: string[];
  specs: { label: string; value: string }[];
}

export const CYLINDER_PRODUCTS: CylinderProduct[] = [
  {
    id: "indane-nondomestic",
    name: "Indane NonDomestic Cylinder",
    weight: "19 kg / 47.5 kg",
    category: "Commercial",
    badge: "Most Popular",
    image: "/images/shop/item-5.jpg",
    summary:
      "Used for Commercial and Industrial applications in Hotels and Industries. Available in 19 kg and 47.5 kg with an option of Vapour Off-Take (VOT) valve or Liquid Off-Take (LOT) valve.",
    idealFor: [
      "Hotels & Restaurants",
      "Bakeries & Cloud Kitchens",
      "Industrial Manifold Banks",
    ],
    specs: [
      { label: "Capacities", value: "19 kg & 47.5 kg" },
      { label: "Valve Options", value: "Vapour Off-Take (VOT) / Liquid Off-Take (LOT)" },
      { label: "Billing", value: "GST Tax Invoice (Input Credit)" },
      { label: "Dispatch SLA", value: "Same-day in Kattedan & South Hyd" },
    ],
  },
  {
    id: "indane-xtratej",
    name: "Indane XTRA TEJ",
    weight: "19 kg / 47.5 kg",
    category: "High-Efficiency",
    badge: "Up to 5–7% Fuel Savings",
    image: "/images/shop/item-6.jpg",
    summary:
      "Differentiated LPG with nano-additive for better thermal efficiency and higher flame temperature (~65°C hotter), engineered for commercial and industrial applications.",
    idealFor: [
      "High-volume Commercial Kitchens",
      "Tandoors, QSR Chains & Banquets",
      "Industrial Food Processing",
    ],
    specs: [
      { label: "Capacities", value: "19 kg, 47.5 kg & 425 kg" },
      { label: "Flame Advantage", value: "Faster cooking & ~5% fuel savings" },
      { label: "Compatibility", value: "Fits standard commercial setups" },
      { label: "Certification", value: "IndianOil Patented Nano-Additive" },
    ],
  },
  {
    id: "indane-nanocut",
    name: "Indane NANOCUT",
    weight: "19 kg / 47.5 kg",
    category: "Industrial",
    badge: "Metal Cutting",
    image: "/images/shop/item-9.jpg",
    summary:
      "Indane NANOCUT is an additized LPG for high-temperature industrial applications based on a proprietary additive formulation innovated at IndianOil R&D—ideal for metal cutting and brazing.",
    idealFor: [
      "Metal Cutting & Fabrication",
      "Foundries & Engineering Workshops",
      "Safer Alternative to Acetylene",
    ],
    specs: [
      { label: "Application", value: "High-temperature industrial cutting" },
      { label: "Performance", value: "Sharper cuts & lower oxygen usage" },
      { label: "Safety", value: "Safer handling vs oxy-acetylene" },
      { label: "Origin", value: "IndianOil R&D Proprietary Formula" },
    ],
  },
  {
    id: "indane-jumbo",
    name: "Indane JUMBO (425 kg)",
    weight: "425 kg",
    category: "Bulk",
    badge: "High Capacity",
    image: "/images/shop/item-10.jpg",
    summary:
      "Customers with higher LPG requirement can use the Indane JUMBO 425 kg cylinder instead of a full Bulk LPG installation, requiring lower investment and footprint.",
    idealFor: [
      "Large Factories & Warehouses",
      "Boilers, Furnaces & Kilns",
      "Large Resorts & Institutional Kitchens",
    ],
    specs: [
      { label: "Capacity", value: "425 kg Net LPG" },
      { label: "Footprint", value: "Compact vs bulk bullet tank" },
      { label: "Supply Mode", value: "Scheduled B2B Contract / AMC" },
      { label: "Compliance", value: "Full PESO & IOCL Standards" },
    ],
  },
  {
    id: "indane-chhotu-5kg",
    name: "Chhotu 5 kg FTL Cylinder",
    weight: "5 kg",
    category: "Portable",
    badge: "No Address Proof",
    image: "/images/shop/item-4.jpg",
    summary:
      "Chhotu 5 kg Free Trade LPG (FTL) caters to migrant professionals, students, food carts, and small commercial establishments who need portable LPG without local address proof.",
    idealFor: [
      "Food Carts & Kiosks",
      "Students & Migrant Professionals",
      "Backup / Portable Kitchen Use",
    ],
    specs: [
      { label: "Net LPG Weight", value: "5.0 kg" },
      { label: "Documentation", value: "Only Photo ID (No local address proof)" },
      { label: "Portability", value: "Easy to carry & refill" },
      { label: "Availability", value: "Ready stock at Kattedan agency" },
    ],
  },
  {
    id: "indane-composite",
    name: "Indane Composite Cylinder (XtraLite)",
    weight: "10 kg / 5 kg",
    category: "Portable",
    badge: "Rust-Free & Translucent",
    image: "/images/shop/item-11.jpg",
    summary:
      "Indane composite cylinder—the latest lightweight LPG offering from IndianOil—features a rust-free fibreglass body and translucent window to check your remaining gas level.",
    idealFor: [
      "Modern Kitchens & Cafes",
      "Boutique Caterers & Demo Kitchens",
      "Easy-lift Indoor Use",
    ],
    specs: [
      { label: "Capacities", value: "10 kg & 5 kg Composite" },
      { label: "Body Type", value: "Lightweight, rust-free & explosion-safe" },
      { label: "Visibility", value: "Translucent gas-level check" },
      { label: "Cleanliness", value: "Zero rust stains on floors" },
    ],
  },
  {
    id: "indane-domestic",
    name: "Indane Domestic Cylinder",
    weight: "14.2 kg / 5 kg",
    category: "Domestic",
    image: "/images/shop/item-8.jpg",
    summary:
      "Trusted Indane household LPG cylinder consumed in kitchens across India, available in standard 14.2 kg and 5 kg capacities with tamper-evident IOCL safety seals.",
    idealFor: [
      "Residential Households",
      "Staff Quarters & Guesthouses",
      "Standard Domestic Kitchens",
    ],
    specs: [
      { label: "Capacities", value: "14.2 kg & 5.0 kg" },
      { label: "Safety", value: "Tamper-evident IOCL seal" },
      { label: "Booking", value: "Quick WhatsApp / IndianOil ONE" },
      { label: "Support", value: "24×7 1906 Emergency Helpline" },
    ],
  },
  {
    id: "indane-tank-truck",
    name: "Indane Tank Truck / Bulk LPG",
    weight: "Bulk Tanker",
    category: "Bulk",
    badge: "Industrial Plants",
    image: "/images/shop/item-12.jpg",
    summary:
      "Direct bulk LPG tanker and cascade supply for large manufacturing plants, pharmaceutical units, and high-consumption industrial facilities in Hyderabad.",
    idealFor: [
      "Pharma & Chemical Plants",
      "Textile, Glass & Packaging Units",
      "24/7 Continuous Production Lines",
    ],
    specs: [
      { label: "Supply Mode", value: "Bulk Tanker & Manifold Cascades" },
      { label: "Account Support", value: "Dedicated B2B Dispatch Desk" },
      { label: "Billing", value: "Commercial Contract & GST Invoice" },
      { label: "Coverage", value: "Kattedan & Greater Hyderabad" },
    ],
  },
];

export const CAROUSEL_SLIDES = [
  {
    src: "/images/indane-one-brand-banner.jpg",
    alt: "IndianOil Indane - One Brand. Many Solutions. Full range of commercial, industrial and domestic LPG cylinders.",
    caption: "One Brand. Many Solutions.",
    subcaption: "Complete Indane Commercial, Industrial & Domestic LPG Range",
  },
  {
    src: "/images/commercial-cylinders-banner.jpg",
    alt: "Indane Commercial LPG Cylinders: 5 kg, 19 kg, 47 kg, 425 kg Jumbo, and Nanocut",
    caption: "Commercial & Industrial Lineup",
    subcaption: "5 kg Chhotu • 19 kg Commercial • 47.5 kg LOT/VOT • 425 kg Jumbo • Nanocut",
  },
  {
    src: "/images/shop/item-12.jpg",
    alt: "Indane Bulk LPG Tank Truck for industrial supply",
    caption: "Bulk Tanker & Manifold Supply",
    subcaption: "Uninterrupted B2B LPG delivery across Kattedan Industrial Area & Hyderabad",
  },
  {
    src: "/images/indane-products.png",
    alt: "Indane XtraTej and Commercial LPG Solutions",
    caption: "Indane XtraTej & Nanocut",
    subcaption: "High-efficiency nano-additive LPG for commercial kitchens & metal cutting",
  },
] as const;

export const CUSTOMER_REVIEWS = [
  {
    name: "Ramesh Reddy",
    company: "Sri Sai Packaging Industries, Kattedan",
    rating: 5,
    product: "47.5 kg Industrial LOT/VOT",
    quote:
      "We switched our factory manifold bank to Trivikrama Gas Agency two years ago. Same-day dispatch in Kattedan and clean GST invoicing every single month.",
  },
  {
    name: "Mohammed Irfan",
    company: "Deccan Spice Kitchen & Banquets, Rajendranagar",
    rating: 5,
    product: "Indane XtraTej 19 kg",
    quote:
      "Ordering refills on WhatsApp takes less than a minute. Indane XtraTej noticeably sped up our tandoor and bulk biryani cooking during weekend rush.",
  },
  {
    name: "Venkatesh Goud",
    company: "Balaji Fabrication & Engineering, Mailardevpally",
    rating: 5,
    product: "Indane Nanocut",
    quote:
      "Using Indane Nanocut gave us cleaner metal cuts and lower oxygen consumption compared to our earlier setup. Their delivery team always checks cylinder seals.",
  },
  {
    name: "Anitha Sharma",
    company: "FreshBake Commercial Bakery, Attapur",
    rating: 5,
    product: "19 kg Commercial Cylinder",
    quote:
      "Reliable morning delivery before our ovens start. Zero weight discrepancies and very responsive support whenever we need extra cylinders for festival orders.",
  },
] as const;

export interface LpgSegment {
  id: "domestic" | "commercial" | "industrial";
  tabLabel: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  image: string;
  cylinders: string[];
  applications: string[];
  benefits: { title: string; detail: string }[];
  ctaLabel: string;
  ctaHref: string;
}

export const LPG_SEGMENTS: LpgSegment[] = [
  {
    id: "domestic",
    tabLabel: "LPG for Domestic",
    eyebrow: "Home & Portable Kitchens",
    title: "LPG for Domestic Households & Portable Needs",
    subtitle:
      "Clean, reliable cooking energy for homes, staff quarters, students, and small households across Kattedan and South Hyderabad—backed by IndianOil's tamper-evident safety seal.",
    image: "/images/shop/item-11.jpg",
    cylinders: [
      "14.2 kg Indane Standard Domestic",
      "10 kg & 5 kg XtraLite Composite (Translucent & Rust-Free)",
      "5 kg Chhotu FTL (Only Photo ID, No Local Address Proof)",
    ],
    applications: [
      "Family Kitchens & Apartments",
      "Company Staff Quarters & Guesthouses",
      "Students & Migrant Professionals (Chhotu 5 kg FTL)",
      "Outdoor Picnics & Backup Kitchens",
    ],
    benefits: [
      {
        title: "Tamper-Evident IOCL Seal",
        detail:
          "Every cylinder is delivered with an intact safety seal and verified net weight.",
      },
      {
        title: "XtraLite Composite Advantage",
        detail:
          "Lightweight, rust-free fibreglass body with a translucent window to see remaining gas.",
      },
      {
        title: "Zero-Hassle 5 kg Chhotu FTL",
        detail:
          "Available over the counter with just a valid Photo ID—ideal for newcomers and hostels.",
      },
      {
        title: "24×7 Emergency Support",
        detail:
          "Protected by IndianOil's nationwide 1906 LPG leak helpline and safety inspections.",
      },
    ],
    ctaLabel: "Book Domestic / Chhotu Refill",
    ctaHref: "/whatsapp-order?cylinder=Chhotu",
  },
  {
    id: "commercial",
    tabLabel: "LPG for Commercial",
    eyebrow: "Hospitality & Food Service",
    title: "LPG for Commercial Kitchens, Hotels & Caterers",
    subtitle:
      "High-uptime 19 kg Commercial and nano-additive Indane XtraTej cylinders engineered for continuous flame stability, faster cooking, and full GST Input Tax Credit.",
    image: "/images/shop/item-6.jpg",
    cylinders: [
      "19 kg Indane NonDomestic Commercial",
      "19 kg Indane XtraTej (Up to 5–7% Fuel Savings)",
      "47.5 kg High-Volume Kitchen Bank",
    ],
    applications: [
      "Hotels, Restaurants & Fine Dining",
      "Cloud Kitchens, QSR Chains & Cafes",
      "Bakeries, Sweet Shops & Mithai Units",
      "Banquet Halls, Hostels & Hospital Canteens",
    ],
    benefits: [
      {
        title: "65°C Hotter Flame with XtraTej",
        detail:
          "Nano-additive formulation cuts cooking time by ~14% and saves 5–7% on monthly LPG bills.",
      },
      {
        title: "Morning & Evening Priority Slots",
        detail:
          "Scheduled same-day dispatch in Kattedan, Rajendranagar, Attapur, and Shamshabad.",
      },
      {
        title: "100% GST Tax Invoices",
        detail:
          "Compliant B2B GST billing so your hospitality business claims full Input Tax Credit.",
      },
      {
        title: "Commercial Hardware Guidance",
        detail:
          "Support for ISI-marked high-pressure regulators, Suraksha hoses, and multi-burner manifolds.",
      },
    ],
    ctaLabel: "Order 19 kg / XtraTej on WhatsApp",
    ctaHref: "/whatsapp-order?cylinder=XTRA%20TEJ",
  },
  {
    id: "industrial",
    tabLabel: "LPG for Industrial",
    eyebrow: "Manufacturing & Heavy Heating",
    title: "LPG for Industrial Plants, Furnaces & Metal Cutting",
    subtitle:
      "Heavy-duty 47.5 kg LOT/VOT manifold banks, Indane Nanocut, 425 kg Indane Jumbo, and bulk tanker solutions tailored for factories in Kattedan Industrial Area and Hyderabad.",
    image: "/images/shop/item-10.jpg",
    cylinders: [
      "47.5 kg Indane Industrial (VOT & LOT Manifold Ready)",
      "Indane Nanocut (High-Temp Metal Cutting & Brazing)",
      "425 kg Indane Jumbo & Bulk Tanker Supply",
    ],
    applications: [
      "Metal Cutting, Fabrication & Foundries",
      "Boilers, Furnaces, Kilns & Heat Treatment",
      "Powder Coating, Glass & Ceramic Units",
      "Pharma, Textile, Packaging & Food Processing Plants",
    ],
    benefits: [
      {
        title: "Indane Nanocut vs Acetylene",
        detail:
          "IndianOil R&D formula delivers sharper cuts, less slag, lower oxygen use, and safer handling.",
      },
      {
        title: "425 kg Jumbo Without Bullet Capex",
        detail:
          "High-capacity LPG supply with lower upfront investment and compact factory footprint.",
      },
      {
        title: "LOT & VOT Manifold Support",
        detail:
          "Liquid Off-Take and Vapour Off-Take cylinders for uninterrupted 24/7 production lines.",
      },
      {
        title: "PESO & IOCL Safety Compliance",
        detail:
          "Regular manifold leak checks, scheduled AMC replenishment, and dedicated B2B dispatch.",
      },
    ],
    ctaLabel: "Request Industrial / Bulk Quote",
    ctaHref: "/commercial-enquiry",
  },
];

export const INDUSTRIES_SERVED = [
  {
    title: "Hotels, Restaurants & QSRs",
    description:
      "Uninterrupted 19 kg & XtraTej refills with morning/evening slot priority and GST invoicing.",
  },
  {
    title: "Factories & Industrial Units",
    description:
      "47.5 kg LOT/VOT cylinders, Nanocut, and 425 kg Jumbo banks for furnaces, boilers, and cutting.",
  },
  {
    title: "Food Processing & Bakeries",
    description:
      "Clean-burning, consistent-calorific LPG for commercial ovens, fryers, and steam boilers.",
  },
  {
    title: "Catering, Hostels & Hospitals",
    description:
      "Flexible bulk scheduling for events, institutional kitchens, and 24/7 campus canteens.",
  },
] as const;

export const SAFETY_RULES = [
  {
    title: "Check the Tamper-Evident Seal & Weight",
    detail:
      "Every Indane commercial cylinder is delivered with an intact IOCL safety seal and verified gross weight. Refuse any cylinder with a broken seal.",
  },
  {
    title: "Use PESO-Approved Regulators & Suraksha Hose",
    detail:
      "Always pair commercial cylinders with ISI-marked high-pressure/commercial regulators and steel-braided Suraksha LPG hoses.",
  },
  {
    title: "Keep Cylinders Upright in Ventilated Areas",
    detail:
      "Store 19 kg and 47.5 kg cylinders upright in well-ventilated, shaded zones away from open flames, electrical panels, and drains.",
  },
  {
    title: "1906 Emergency Leak Protocol",
    detail:
      "If you smell gas: turn off the regulator, extinguish all flames, do NOT operate electrical switches, open doors/windows, and call 1906 immediately.",
  },
] as const;
