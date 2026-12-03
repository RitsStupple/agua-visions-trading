import type { ProductCategory } from './catalog';

export const MARQUEE_SECTORS = [
  'DOH Regional Hospitals & Medical Centers',
  'Provincial & Municipal LGU Health Offices',
  'Ophthalmology & Optometry Centers',
  'Retail & Hospital Pharmacies',
  'Corporate & Government Administrative Offices',
  'Diagnostic Clinics & Laboratories',
];

export interface DivisionCardData {
  index: string;
  code: string;
  tag: string;
  tone: 'aqua' | 'teal' | 'slate';
  filter: ProductCategory;
  featured?: boolean;
  image: string;
  imageAlt: string;
  title: string;
  desc: string;
  highlights: string[];
  ctaLabel: string;
}

export const DIVISIONS: DivisionCardData[] = [
  {
    index: '01',
    code: 'DIV-OPH • STERILE',
    tag: 'Signature Specialty',
    tone: 'aqua',
    filter: 'eyedrops',
    featured: true,
    image: '/assets/category-eyedrops.svg',
    imageAlt: 'Sterile ophthalmic eye drops and lubricating tears from Agua Visions Trading',
    title: 'Ophthalmic Care & Eye Drops',
    desc: 'Preservative-free lubricating tears, antibiotic eye drops, and sterile unit-dose vials trusted by eye centers and clinics.',
    highlights: [
      'Sodium Hyaluronate & CMC Lubricating Drops',
      'Rx Antimicrobial & Post-Op Eye Solutions',
      'Climate-Monitored Cold & Controlled Storage',
    ],
    ctaLabel: 'Browse Ophthalmic Line',
  },
  {
    index: '02',
    code: 'DIV-MED • FDA CPR',
    tag: 'Hospital & Pharmacy',
    tone: 'teal',
    filter: 'medicine',
    image: '/assets/category-medicine.svg',
    imageAlt: 'Pharmaceutical medicines, generics, and clinical vaccines',
    title: 'Pharmaceuticals & Medicines',
    desc: 'FDA-registered generics, essential therapeutics, vitamins, and vaccines delivered with full batch Certificate of Analysis.',
    highlights: [
      'DOH Hospital & LGU Formulary Essentials',
      '100% Lot, Batch & Long-Expiry Traceability',
      'Complete CPR & COA Audit Documentation',
    ],
    ctaLabel: 'Browse Medicine Line',
  },
  {
    index: '03',
    code: 'DIV-OFC • BULK',
    tag: 'Institutional & LGU',
    tone: 'slate',
    filter: 'office',
    image: '/assets/category-office.svg',
    imageAlt: 'Office supplies, bond paper, archival binders, and stationery',
    title: 'Office & Institutional Supplies',
    desc: 'Archival copy paper, heavy-duty patient chart binders, and daily desk essentials packed cleanly in separate dry-goods zones.',
    highlights: [
      '80gsm Ultra-Bright A4 & Legal Bond Paper',
      'Patient Chart Binders, Folders & Desk Kits',
      'Consolidated PO & Official SI / DR Billing',
    ],
    ctaLabel: 'Browse Office Line',
  },
];

export const STANDARDS_METRICS = [
  { target: 18, decimals: 0, suffix: '', title: 'Philippine Regions Served', note: 'From Region I HQ in Aringay, La Union to Luzon, Visayas & Mindanao.' },
  { target: 100, decimals: 0, suffix: '%', title: 'FDA CPR & Lot Verified', note: 'Every pharmaceutical & ophthalmic batch ships with verifiable traceability.' },
  { target: 24, decimals: 0, suffix: 'hr', title: 'Fast RFQ Quotation Turnaround', note: 'Dedicated institutional desk for PhilGEPS bids, hospitals, and clinics.' },
  { target: 99.8, decimals: 1, suffix: '%', title: 'On-Spec Contract Delivery', note: 'Proven track record across DOH hospitals, LGUs, clinics, and private buyers.' },
];

export const WORKFLOW_STEPS = [
  {
    num: '01',
    title: 'Accredited Sourcing & Importation',
    desc: 'Direct distribution ties with GMP-certified pharmaceutical labs, ophthalmic manufacturers, and commercial stationery suppliers.',
  },
  {
    num: '02',
    title: 'Strict Cold-Chain & Dry Zoning',
    desc: 'Temperature-sensitive vaccines, eye drops, and medicines are stored in climate-monitored zones separate from dry office inventory.',
  },
  {
    num: '03',
    title: 'PhilGEPS & Audit-Ready Docs',
    desc: 'Seamless support for Purchase Requests (PR), RFQ bidding, delivery receipts, CPRs, and lot/expiry verification for COA compliance.',
  },
  {
    num: '04',
    title: 'Prompt Regional & Nationwide Dispatch',
    desc: 'Fast dedicated delivery across Region I, CAR, Central Luzon, Metro Manila, and nationwide institutional accounts.',
  },
];

export const TESTIMONIALS = [
  {
    initials: 'EC',
    tone: 'aqua' as const,
    quote: '“Agua Visions Trading keeps our ophthalmology clinic stocked with sterile lubricating tears and post-op eye drops on schedule, with complete lot traceability every single delivery.”',
    name: 'Ophthalmology Clinic Director',
    role: 'Eye Center Partner • Northern Luzon',
  },
  {
    initials: 'HP',
    tone: 'teal' as const,
    quote: '“Their PhilGEPS and FDA documentation is always complete on the first submission. Having clean CPRs, batch COAs, and long-expiry stock makes hospital procurement effortless.”',
    name: 'Chief Hospital Pharmacist',
    role: 'Public & Private Medical Center Procurement',
  },
  {
    initials: 'AO',
    tone: 'slate' as const,
    quote: '“Having one responsive local supplier for both our employee clinic medicines, eye drops, and monthly A4/Legal office supplies simplified our purchasing and cut lead times dramatically.”',
    name: 'Administrative & Purchasing Head',
    role: 'Commercial Office & Institutional Buyer',
  },
];

export const FAQS = [
  {
    q: 'Can we order medicines, eye drops, and office supplies together?',
    a: 'Yes. Agua Visions Trading lets clinics, hospitals, pharmacies, LGUs, and private companies consolidate pharmaceutical medicines, ophthalmic eye drops, and daily office supplies with one accredited supplier—packed safely in separate clinical and dry-goods containers.',
  },
  {
    q: 'Do you participate in PhilGEPS government procurement and hospital bidding?',
    a: 'Yes. Agua Visions Trading is an active PhilGEPS-registered supplier serving DOH medical centers, provincial/municipal governments, and public health institutions with complete eligibility, FDA CPR, and batch COA documents.',
  },
  {
    q: 'Where is Agua Visions Trading located, and which areas do you deliver to?',
    a: 'Our principal office is at 2DD Building, San Benito Sur, Aringay, La Union (Region I). We provide fast regional delivery across La Union, Baguio/CAR, Ilocos, Pangasinan, Central Luzon, Metro Manila, and nationwide shipping for institutional orders.',
  },
  {
    q: 'How can private clinics, pharmacies, or offices request a price list?',
    a: 'Simply add items from our catalog above into your Quote List, submit the inquiry form below, email aguavisions@gmail.com, call 0916-640-9398, or message us directly on Facebook at @aguavisionstrading.',
  },
];
