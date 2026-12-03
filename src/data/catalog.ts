export type ProductCategory = 'eyedrops' | 'medicine' | 'office';

export interface CatalogProduct {
  sku: string;
  category: ProductCategory;
  categoryLabel: string;
  name: string;
  shortName: string;
  spec: string;
  packUnit: string;
  stockBadge: string;
  storageZone: string;
  complianceDocs: string;
}

export const CATALOG_PRODUCTS: CatalogProduct[] = [
  {
    sku: 'AVT-OPH-201',
    category: 'eyedrops',
    categoryLabel: 'Eye Drops',
    name: 'Sodium Hyaluronate 0.18% Lubricating Eye Drops',
    shortName: 'Sodium Hyaluronate 0.18% Lubricating Drops',
    spec: 'Preservative-free sterile ophthalmic tears for dry-eye relief, post-procedure hydration, and digital screen fatigue.',
    packUnit: '10 mL Sterile Dropper • Box / Bulk',
    stockBadge: 'In Stock',
    storageZone: 'Climate-Monitored Clinical Storage (15°C–25°C)',
    complianceDocs: 'FDA CPR, Batch COA, Official SI & DR',
  },
  {
    sku: 'AVT-MED-104',
    category: 'medicine',
    categoryLabel: 'Medicine',
    name: 'Paracetamol 500mg Film-Coated Caplets (Box of 100)',
    shortName: 'Paracetamol 500mg Clinical Caplets',
    spec: 'USP-grade antipyretic & analgesic caplets in foil blister strips for hospital dispensaries, pharmacies, and clinics.',
    packUnit: '100 Caplets / Box • Long Expiry',
    stockBadge: 'CPR & COA',
    storageZone: 'Climate-Monitored Clinical Storage (15°C–25°C)',
    complianceDocs: 'FDA CPR, Batch COA, Official SI & DR',
  },
  {
    sku: 'AVT-OFC-308',
    category: 'office',
    categoryLabel: 'Office Supplies',
    name: 'Multi-Purpose 80gsm Ultra-Bright Bond Paper (A4 / Legal)',
    shortName: '80gsm Ultra-Bright Bond Paper (A4 / Legal)',
    spec: 'Jam-free archival copy & laser paper engineered for high-volume medical charts, billing, and LGU documentation.',
    packUnit: '500 Sheets / Ream • 5 Reams / Box',
    stockBadge: 'Bulk Ready',
    storageZone: 'Dry-Zone Commercial Warehouse',
    complianceDocs: 'Official SI, Delivery Receipt & PhilGEPS Docs',
  },
  {
    sku: 'AVT-OPH-214',
    category: 'eyedrops',
    categoryLabel: 'Eye Drops',
    name: 'Carboxymethylcellulose 0.5% Unit-Dose Ophthalmic Vials',
    shortName: 'Carboxymethylcellulose 0.5% Unit-Dose Vials',
    spec: 'Single-use sterile lubricating vials formulated for ophthalmology centers, LASIK recovery, and sensitive eyes.',
    packUnit: '30 Sterile Vials / Box • Clinic Pack',
    stockBadge: 'Sterile Grade',
    storageZone: 'Climate-Monitored Clinical Storage (15°C–25°C)',
    complianceDocs: 'FDA CPR, Sterility COA, Official SI & DR',
  },
  {
    sku: 'AVT-MED-118',
    category: 'medicine',
    categoryLabel: 'Medicine',
    name: 'Amoxicillin 500mg Capsules (Hospital & Pharmacy Pack)',
    shortName: 'Amoxicillin 500mg Broad-Spectrum Capsules',
    spec: 'FDA-registered antimicrobial therapy supplied with full batch Certificate of Analysis for licensed hospitals & pharmacies.',
    packUnit: '100 Capsules / Box • Rx Institutional',
    stockBadge: 'FDA Verified',
    storageZone: 'Climate-Monitored Clinical Storage (15°C–25°C)',
    complianceDocs: 'FDA CPR, Batch COA, Official SI & DR (LTO Req.)',
  },
  {
    sku: 'AVT-OFC-329',
    category: 'office',
    categoryLabel: 'Office Supplies',
    name: 'Heavy-Duty Lever-Arch Data & Chart Binders',
    shortName: 'Heavy-Duty Lever-Arch Data & Chart Binders',
    spec: 'Reinforced polypropylene arch files with spine index pockets for patient records, PhilGEPS bid folders, and accounting.',
    packUnit: '12 Binders / Carton • Assorted Colors',
    stockBadge: 'In Stock',
    storageZone: 'Dry-Zone Commercial Warehouse',
    complianceDocs: 'Official SI, Delivery Receipt & PhilGEPS Docs',
  },
  {
    sku: 'AVT-OPH-229',
    category: 'eyedrops',
    categoryLabel: 'Eye Drops',
    name: 'Moxifloxacin 0.5% Sterile Ophthalmic Solution (Rx)',
    shortName: 'Moxifloxacin 0.5% Ophthalmic Solution (Rx)',
    spec: 'Fourth-generation fluoroquinolone eye drops for bacterial conjunctivitis and perioperative eye center protocols.',
    packUnit: '5 mL Sterile Bottle • Rx Clinic Supply',
    stockBadge: 'Rx Ophthalmic',
    storageZone: 'Climate-Monitored Clinical Storage (15°C–25°C)',
    complianceDocs: 'FDA CPR, Batch COA, Official SI & DR (LTO Req.)',
  },
  {
    sku: 'AVT-MED-132',
    category: 'medicine',
    categoryLabel: 'Medicine',
    name: 'Ascorbic Acid + Zinc 500mg/10mg Daily Immunity Caps',
    shortName: 'Ascorbic Acid + Zinc Clinical Immunity Caps',
    spec: 'High-bioavailability vitamin C and zinc formulation trusted by corporate clinics, LGUs, and community pharmacies.',
    packUnit: '100 Capsules / Box • Wholesale Tier',
    stockBadge: 'High Demand',
    storageZone: 'Climate-Monitored Clinical Storage (15°C–25°C)',
    complianceDocs: 'FDA CPR, Batch COA, Official SI & DR',
  },
  {
    sku: 'AVT-OFC-345',
    category: 'office',
    categoryLabel: 'Office Supplies',
    name: 'Smooth-Flow 0.5mm Clinical Charting Gel Pens & Desk Kit',
    shortName: '0.5mm Clinical Charting Gel Pens & Desk Kit',
    spec: 'Quick-dry smudge-resistant archival ink pens paired with sticky flags, clips, and staplers for busy nurses & offices.',
    packUnit: '24 Pens / Box • Institutional Bundle',
    stockBadge: 'Ready Stock',
    storageZone: 'Dry-Zone Commercial Warehouse',
    complianceDocs: 'Official SI, Delivery Receipt & PhilGEPS Docs',
  },
];
