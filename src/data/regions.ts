export type DeliveryTier = 'hq' | 'express' | 'nationwide';

export interface RegionCoverageInfo {
  id: string;
  tier: DeliveryTier;
  tierLabel: string;
  code: string;
  shortLabel: string;
  title: string;
  eta: string;
  shortEta: string;
  areas: string;
  desc: string;
}

export interface ServiceHubPin {
  id: string;
  regionId: string;
  name: string;
  lat: number;
  lng: number;
  isHq?: boolean;
}

export interface RegionBoundary {
  id: string;
  name: string;
  short: string;
  bounds: [number, number, number, number];
  label: [number, number];
  path: string;
}

export const MAP_GEOGRAPHY = {
  width: 440,
  height: 530,
  scale: 1669.1783535495304,
  originX: -3327.9588106056526,
  originY: 647.782625967687,
} as const;

export const NATIONAL_LABELS: Record<string, [number, number]> = {
  '01': [132, 153],
  '02': [259, 122],
  '03': [133, 185],
  '04': [157, 245],
  '05': [308, 226],
  '06': [198, 305],
  '07': [332, 341],
  '08': [351, 278],
  '09': [211, 413],
  '10': [358, 369],
  '11': [373, 440],
  '12': [276, 493],
  '13': [145, 215],
  '14': [148, 114],
  '16': [367, 399],
  '17': [95, 358],
  '18': [208, 366],
  '19': [236, 448],
};

export const REGION_COVERAGE: Record<string, RegionCoverageInfo> = {
  '01': {
    id: '01',
    tier: 'hq',
    tierLabel: 'HQ & Direct Fleet',
    code: 'REGION I • HQ',
    shortLabel: 'Region I • La Union HQ',
    title: 'Region I (Ilocos Region) — Principal HQ',
    eta: 'Same-Day – 24 Hours',
    shortEta: 'Same-Day',
    areas: 'La Union (HQ), Pangasinan, Ilocos Sur & Ilocos Norte',
    desc: 'Direct same-day and next-day institutional dispatch from our principal warehouse at 2DD Bldg., San Benito Sur, Aringay, La Union serving hospitals, eye clinics, pharmacies, and LGUs.',
  },
  '14': {
    id: '14',
    tier: 'hq',
    tierLabel: 'HQ & Direct Fleet',
    code: 'CAR • DIRECT',
    shortLabel: 'CAR • Baguio & Benguet',
    title: 'Cordillera Administrative Region (CAR)',
    eta: 'Same-Day – Next-Day',
    shortEta: 'Next-Day',
    areas: 'Baguio City, Benguet, Abra, Ifugao, Kalinga & Mt. Province',
    desc: 'Rapid highland delivery from nearby La Union HQ to Baguio medical centers, ophthalmology clinics, pharmacies, and provincial health offices.',
  },
  '02': {
    id: '02',
    tier: 'express',
    tierLabel: 'Express Luzon (1–2 Days)',
    code: 'REGION II • EXPRESS',
    shortLabel: 'Region II • Cagayan Valley',
    title: 'Region II (Cagayan Valley)',
    eta: '1–2 Business Days',
    shortEta: '1–2 Days',
    areas: 'Tuguegarao, Cagayan, Isabela, Nueva Vizcaya & Quirino',
    desc: 'Scheduled Northern Luzon wholesale routes serving regional hospitals, municipal health units, private eye clinics, and institutional offices.',
  },
  '03': {
    id: '03',
    tier: 'express',
    tierLabel: 'Express Luzon (1–2 Days)',
    code: 'REGION III • EXPRESS',
    shortLabel: 'Region III • Central Luzon',
    title: 'Region III (Central Luzon)',
    eta: '1–2 Business Days',
    shortEta: '1–2 Days',
    areas: 'Tarlac, Pampanga, Bulacan, Nueva Ecija, Bataan & Zambales',
    desc: 'Direct TPLEX/NLEX corridor dispatch for bulk pharmaceutical orders, sterile eye drops, PhilGEPS contracts, and corporate office supplies.',
  },
  '13': {
    id: '13',
    tier: 'express',
    tierLabel: 'Express Luzon (1–2 Days)',
    code: 'NCR • EXPRESS',
    shortLabel: 'NCR • Metro Manila',
    title: 'National Capital Region (Metro Manila)',
    eta: '1–2 Business Days',
    shortEta: '1–2 Days',
    areas: 'Manila, Quezon City, Makati, Pasig, Taguig & Metro Clinics',
    desc: 'Fast institutional fulfillment for Metro Manila eye centers, hospital pharmacies, corporate clinics, and national government agencies.',
  },
  '04': {
    id: '04',
    tier: 'express',
    tierLabel: 'Express Luzon (1–2 Days)',
    code: 'REGION IV-A • EXPRESS',
    shortLabel: 'Region IV-A • CALABARZON',
    title: 'Region IV-A (CALABARZON)',
    eta: '1–2 Business Days',
    shortEta: '1–2 Days',
    areas: 'Cavite, Laguna, Batangas, Rizal & Quezon',
    desc: 'Reliable Southern Tagalog delivery for private hospitals, diagnostic centers, retail pharmacies, and industrial estate offices.',
  },
  '05': {
    id: '05',
    tier: 'nationwide',
    tierLabel: 'Nationwide Dispatch',
    code: 'REGION V • NATIONWIDE',
    shortLabel: 'Region V • Bicol Region',
    title: 'Region V (Bicol Region)',
    eta: '2–3 Business Days',
    shortEta: '2–3 Days',
    areas: 'Legazpi, Naga, Albay, Camarines Sur & Sorsogon',
    desc: 'Temperature-monitored and batch-tracked institutional shipments via accredited Luzon cargo partners for hospitals, clinics, and LGUs.',
  },
  '17': {
    id: '17',
    tier: 'nationwide',
    tierLabel: 'Nationwide Dispatch',
    code: 'MIMAROPA • NATIONWIDE',
    shortLabel: 'MIMAROPA • Palawan',
    title: 'MIMAROPA Region',
    eta: '2–4 Business Days',
    shortEta: '2–4 Days',
    areas: 'Mindoro, Marinduque, Romblon & Palawan (Puerto Princesa)',
    desc: 'Insured air and RoRo institutional fulfillment for island hospitals, municipal health offices, and eye care practices.',
  },
  '06': {
    id: '06',
    tier: 'nationwide',
    tierLabel: 'Nationwide Dispatch',
    code: 'REGION VI • VISAYAS',
    shortLabel: 'Region VI • Western Visayas',
    title: 'Region VI (Western Visayas)',
    eta: '2–4 Business Days',
    shortEta: '2–4 Days',
    areas: 'Iloilo City, Capiz, Aklan, Antique & Guimaras',
    desc: 'Nationwide air/sea cold-chain and dry-goods dispatch supporting Visayas medical centers, pharmacies, and procurement bids.',
  },
  '07': {
    id: '07',
    tier: 'nationwide',
    tierLabel: 'Nationwide Dispatch',
    code: 'REGION VII • VISAYAS',
    shortLabel: 'Region VII • Central Visayas',
    title: 'Region VII (Central Visayas)',
    eta: '2–4 Business Days',
    shortEta: '2–4 Days',
    areas: 'Cebu City, Mandaue, Lapu-Lapu, Bohol & Siquijor',
    desc: 'Dedicated Visayas institutional shipping for ophthalmic eye clinics, tertiary hospitals, and multi-branch commercial offices.',
  },
  '08': {
    id: '08',
    tier: 'nationwide',
    tierLabel: 'Nationwide Dispatch',
    code: 'REGION VIII • VISAYAS',
    shortLabel: 'Region VIII • Eastern Visayas',
    title: 'Region VIII (Eastern Visayas)',
    eta: '3–4 Business Days',
    shortEta: '3–4 Days',
    areas: 'Tacloban, Ormoc, Leyte, Samar & Biliran',
    desc: 'Complete FDA-compliant documentation and lot-tracked shipments for DOH hospitals, LGUs, and private healthcare providers.',
  },
  '18': {
    id: '18',
    tier: 'nationwide',
    tierLabel: 'Nationwide Dispatch',
    code: 'NIR • VISAYAS',
    shortLabel: 'NIR • Negros Island',
    title: 'Negros Island Region (NIR)',
    eta: '2–4 Business Days',
    shortEta: '2–4 Days',
    areas: 'Bacolod, Dumaguete, Negros Occidental & Negros Oriental',
    desc: 'Consolidated pharmaceutical, ophthalmic, and office supply shipments tailored for Negros hospitals and institutional accounts.',
  },
  '09': {
    id: '09',
    tier: 'nationwide',
    tierLabel: 'Nationwide Dispatch',
    code: 'REGION IX • MINDANAO',
    shortLabel: 'Region IX • Zamboanga',
    title: 'Region IX (Zamboanga Peninsula)',
    eta: '3–5 Business Days',
    shortEta: '3–5 Days',
    areas: 'Zamboanga City, Pagadian, Dipolog & Sibugay',
    desc: 'Accredited nationwide logistics with full CPR and batch COA documentation for public and private healthcare buyers.',
  },
  '10': {
    id: '10',
    tier: 'nationwide',
    tierLabel: 'Nationwide Dispatch',
    code: 'REGION X • MINDANAO',
    shortLabel: 'Region X • Northern Mindanao',
    title: 'Region X (Northern Mindanao)',
    eta: '3–5 Business Days',
    shortEta: '3–5 Days',
    areas: 'Cagayan de Oro, Iligan, Bukidnon & Misamis',
    desc: 'Wholesale institutional delivery serving Northern Mindanao hospitals, eye centers, pharmacies, and LGU procurement offices.',
  },
  '11': {
    id: '11',
    tier: 'nationwide',
    tierLabel: 'Nationwide Dispatch',
    code: 'REGION XI • MINDANAO',
    shortLabel: 'Region XI • Davao Region',
    title: 'Region XI (Davao Region)',
    eta: '3–5 Business Days',
    shortEta: '3–5 Days',
    areas: 'Davao City, Tagum, Digos & Panabo',
    desc: 'Priority air-cargo and institutional freight fulfillment for Davao medical centers, ophthalmic clinics, and corporate offices.',
  },
  '12': {
    id: '12',
    tier: 'nationwide',
    tierLabel: 'Nationwide Dispatch',
    code: 'REGION XII • MINDANAO',
    shortLabel: 'Region XII • SOCCSKSARGEN',
    title: 'Region XII (SOCCSKSARGEN)',
    eta: '3–5 Business Days',
    shortEta: '3–5 Days',
    areas: 'General Santos, Koronadal, Kidapawan & South Cotabato',
    desc: 'Dependable nationwide fulfillment for wholesale medicines, sterile eye drops, and institutional office supplies.',
  },
  '16': {
    id: '16',
    tier: 'nationwide',
    tierLabel: 'Nationwide Dispatch',
    code: 'REGION XIII • MINDANAO',
    shortLabel: 'Region XIII • Caraga',
    title: 'Region XIII (Caraga)',
    eta: '3–5 Business Days',
    shortEta: '3–5 Days',
    areas: 'Butuan, Surigao, Agusan & Dinagat Islands',
    desc: 'Batch-verified institutional supply with complete PhilGEPS eligibility and COA audit-ready paperwork.',
  },
  '19': {
    id: '19',
    tier: 'nationwide',
    tierLabel: 'Nationwide Dispatch',
    code: 'BARMM • MINDANAO',
    shortLabel: 'BARMM • Bangsamoro',
    title: 'Bangsamoro Autonomous Region (BARMM)',
    eta: '4–5 Business Days',
    shortEta: '4–5 Days',
    areas: 'Cotabato City, Marawi, Maguindanao & Lanao del Sur',
    desc: 'Nationwide institutional dispatch for health units, hospitals, clinics, and government administrative offices.',
  },
};

export const QUICK_JUMP_ORDER = [
  '01', '14', '02', '03', '13', '04', '05', '17', '06', '07', '08', '18', '09', '10', '11', '12', '16', '19',
];

export const SERVICE_HUBS: ServiceHubPin[] = [
  { id: 'hq', regionId: '01', name: 'Aringay, La Union (HQ)', lat: 16.3976, lng: 120.3547, isHq: true },
  { id: 'baguio', regionId: '14', name: 'Baguio City', lat: 16.4023, lng: 120.596 },
  { id: 'vigan', regionId: '01', name: 'Vigan / Ilocos', lat: 17.5747, lng: 120.3869 },
  { id: 'dagupan', regionId: '01', name: 'Dagupan, Pangasinan', lat: 16.0433, lng: 120.3333 },
  { id: 'tuguegarao', regionId: '02', name: 'Tuguegarao', lat: 17.6131, lng: 121.7269 },
  { id: 'angeles', regionId: '03', name: 'Angeles / Pampanga', lat: 15.1451, lng: 120.5451 },
  { id: 'manila', regionId: '13', name: 'Metro Manila', lat: 14.6061, lng: 120.9803 },
  { id: 'cebu', regionId: '07', name: 'Cebu City', lat: 10.3219, lng: 123.8981 },
  { id: 'iloilo', regionId: '06', name: 'Iloilo City', lat: 10.705, lng: 122.545 },
  { id: 'davao', regionId: '11', name: 'Davao City', lat: 7.1907, lng: 125.4553 },
];
