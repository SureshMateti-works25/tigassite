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
  category: "Commercial" | "High-Efficiency" | "Industrial" | "Bulk";
  badge?: string;
  image: string;
  summary: string;
  idealFor: string[];
  specs: { label: string; value: string }[];
}

export const CYLINDER_PRODUCTS: CylinderProduct[] = [
  {
    id: "indane-19kg",
    name: "Indane 19 kg Commercial",
    weight: "19 kg",
    category: "Commercial",
    badge: "Most Popular",
    image: "/images/commercial-cylinder.jpg",
    summary:
      "Standard commercial LPG cylinder engineered for continuous daily kitchen and hospitality operations with reliable pressure.",
    idealFor: [
      "Hotels & Restaurants",
      "Bakeries & Sweet Shops",
      "Cloud Kitchens & Canteens",
      "Catering Units",
    ],
    specs: [
      { label: "Net LPG Weight", value: "19.0 kg" },
      { label: "Valve Type", value: "Standard Pin / SC Commercial" },
      { label: "Billing", value: "GST Tax Invoice (Input Credit)" },
      { label: "Dispatch SLA", value: "Same-day in Kattedan & South Hyd" },
    ],
  },
  {
    id: "indane-xtratej-19kg",
    name: "Indane XtraTej 19 kg",
    weight: "19 kg",
    category: "High-Efficiency",
    badge: "Up to 5–7% Fuel Savings",
    image: "/images/indane-products.png",
    summary:
      "Nano-additive fortified commercial LPG from IndianOil that delivers a hotter blue flame, faster cooking times, and lower gas consumption.",
    idealFor: [
      "High-volume Commercial Kitchens",
      "Banquet Halls & QSR Chains",
      "Industrial Food Processing",
      "Tandoors & Heavy Burners",
    ],
    specs: [
      { label: "Net LPG Weight", value: "19.0 kg" },
      { label: "Flame Advantage", value: "Higher thermal efficiency" },
      { label: "Compatibility", value: "Fits standard 19 kg commercial setups" },
      { label: "Certification", value: "IOCL Patented Formulation" },
    ],
  },
  {
    id: "indane-47-5kg",
    name: "Indane 47.5 kg Industrial (LOT / VOT)",
    weight: "47.5 kg",
    category: "Industrial",
    badge: "Heavy Duty",
    image: "/images/indane-cooking-gas.jpg",
    summary:
      "High-capacity industrial cylinders available in Vapour Off-Take (VOT) and Liquid Off-Take (LOT) variants for manifold banks and heavy heating.",
    idealFor: [
      "Manufacturing & Metal Cutting",
      "Boilers, Furnaces & Kilns",
      "Powder Coating & Glass Units",
      "Large Resorts & Hospitals",
    ],
    specs: [
      { label: "Net LPG Weight", value: "47.5 kg" },
      { label: "Variants", value: "VOT & LOT (Manifold Ready)" },
      { label: "Safety Standard", value: "PESO & BIS Certified" },
      { label: "Support", value: "Manifold inspection & pressure check" },
    ],
  },
  {
    id: "indane-bulk-425kg",
    name: "425 kg Jumbo / Bulk & Manifold Solutions",
    weight: "425 kg / Bulk",
    category: "Bulk",
    badge: "Custom B2B",
    image: "/images/indane-tanker.jpg",
    summary:
      "End-to-end bulk LPG supply, multi-cylinder manifold banks, and scheduled tanker replenishment for large industrial plants in Hyderabad.",
    idealFor: [
      "Large Factories & Warehouses",
      "Pharma & Chemical Plants",
      "Textile & Packaging Units",
      "24/7 Continuous Operations",
    ],
    specs: [
      { label: "Capacity", value: "425 kg Jumbo / Custom Bank" },
      { label: "Supply Mode", value: "Scheduled Contract / AMC" },
      { label: "Compliance", value: "Full PESO & IOCL Engineering" },
      { label: "Account Manager", value: "Dedicated B2B Dispatch Desk" },
    ],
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
      "47.5 kg LOT/VOT cylinders and manifold banks for furnaces, boilers, metal cutting, and ovens.",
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
