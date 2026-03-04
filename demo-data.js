/**
 * Demo data for Supplier Price Lists MVP
 * Simulates 10 suppliers with products, options, and pricing
 */

const EUR_TO_USD = 1.08;
const TARIFF_RATE = 0.20;
const RETAIL_MARKUP = 0.50;

// Company-specific discount formulas: array of percentages applied sequentially
// e.g. [45] = 45% off, [50, 10] = 50% off then 10% off remainder
const SUPPLIER_DISCOUNTS = {
  'EuroFurniture Co': [45],
  'Nordic Design Ltd': [50, 10],
  'Italian Imports': [40],
  'German Craft GmbH': [48, 5],
  'Scandinavian Home': [42],
  'Dutch Interior': [45, 8],
  'French Elegance': [38],
  'Spanish Oak': [44],
  'Belgian Woodworks': [46, 6],
  'Austrian Quality': [41]
};

const DEMO_SUPPLIERS = [
  { id: 'supplier-1', name: 'EuroFurniture Co' },
  { id: 'supplier-2', name: 'Nordic Design Ltd' },
  { id: 'supplier-3', name: 'Italian Imports' },
  { id: 'supplier-4', name: 'German Craft GmbH' },
  { id: 'supplier-5', name: 'Scandinavian Home' },
  { id: 'supplier-6', name: 'Dutch Interior' },
  { id: 'supplier-7', name: 'French Elegance' },
  { id: 'supplier-8', name: 'Spanish Oak' },
  { id: 'supplier-9', name: 'Belgian Woodworks' },
  { id: 'supplier-10', name: 'Austrian Quality' }
];

const DEMO_PRODUCTS = [
  { id: 'p1', supplierId: 'supplier-1', itemNumber: 'EF-001', name: 'Oak Dining Table', basePrice: 450, options: { size: ['120cm', '150cm', '180cm'], finish: ['Natural', 'Walnut', 'White'] }},
  { id: 'p2', supplierId: 'supplier-1', itemNumber: 'EF-002', name: 'Upholstered Chair', basePrice: 185, options: { size: ['Standard'], finish: ['Fabric Grey', 'Fabric Navy', 'Leather Black'] }},
  { id: 'p3', supplierId: 'supplier-1', itemNumber: 'EF-003', name: 'Bookshelf Unit', basePrice: 320, options: { size: ['3-shelf', '5-shelf', '7-shelf'], finish: ['Oak', 'White', 'Black'] }},
  { id: 'p4', supplierId: 'supplier-2', itemNumber: 'ND-101', name: 'Minimalist Sofa', basePrice: 890, options: { size: ['2-seat', '3-seat', 'Corner'], finish: ['Grey', 'Beige', 'Charcoal'] }},
  { id: 'p5', supplierId: 'supplier-2', itemNumber: 'ND-102', name: 'Coffee Table', basePrice: 275, options: { size: ['80cm', '100cm', '120cm'], finish: ['Oak', 'Walnut', 'Black'] }},
  { id: 'p6', supplierId: 'supplier-2', itemNumber: 'ND-103', name: 'Side Table', basePrice: 145, options: { size: ['40cm', '50cm'], finish: ['Oak', 'White'] }},
  { id: 'p7', supplierId: 'supplier-3', itemNumber: 'II-201', name: 'Marble Console', basePrice: 620, options: { size: ['120cm', '150cm'], finish: ['Carrara', 'Calacatta', 'Nero'] }},
  { id: 'p8', supplierId: 'supplier-3', itemNumber: 'II-202', name: 'Velvet Armchair', basePrice: 380, options: { size: ['Standard'], finish: ['Emerald', 'Sapphire', 'Burgundy'] }},
  { id: 'p9', supplierId: 'supplier-4', itemNumber: 'GC-301', name: 'Engineered Desk', basePrice: 520, options: { size: ['140cm', '160cm', '180cm'], finish: ['Oak', 'Walnut', 'White Oak'] }},
  { id: 'p10', supplierId: 'supplier-4', itemNumber: 'GC-302', name: 'Office Chair', basePrice: 295, options: { size: ['Standard'], finish: ['Black', 'Grey', 'Brown'] }},
  { id: 'p11', supplierId: 'supplier-5', itemNumber: 'SH-401', name: 'Pine Bed Frame', basePrice: 340, options: { size: ['Single', 'Double', 'King'], finish: ['Natural', 'White', 'Grey'] }},
  { id: 'p12', supplierId: 'supplier-5', itemNumber: 'SH-402', name: 'Nightstand', basePrice: 165, options: { size: ['Standard'], finish: ['Pine', 'White', 'Black'] }},
  { id: 'p13', supplierId: 'supplier-6', itemNumber: 'DI-501', name: 'Dining Bench', basePrice: 220, options: { size: ['120cm', '150cm'], finish: ['Oak', 'Walnut'] }},
  { id: 'p14', supplierId: 'supplier-6', itemNumber: 'DI-502', name: 'Bar Stool', basePrice: 125, options: { size: ['65cm', '75cm'], finish: ['Oak', 'Black'] }},
  { id: 'p15', supplierId: 'supplier-7', itemNumber: 'FE-601', name: 'Chandelier', basePrice: 280, options: { size: ['Small', 'Medium', 'Large'], finish: ['Brass', 'Chrome', 'Black'] }},
  { id: 'p16', supplierId: 'supplier-7', itemNumber: 'FE-602', name: 'Floor Lamp', basePrice: 195, options: { size: ['Standard'], finish: ['Brass', 'Black', 'White'] }},
  { id: 'p17', supplierId: 'supplier-8', itemNumber: 'SO-701', name: 'Solid Oak Desk', basePrice: 580, options: { size: ['150cm', '180cm'], finish: ['Natural', 'Dark', 'Oiled'] }},
  { id: 'p18', supplierId: 'supplier-8', itemNumber: 'SO-702', name: 'Filing Cabinet', basePrice: 245, options: { size: ['2-drawer', '4-drawer'], finish: ['Oak', 'White'] }},
  { id: 'p19', supplierId: 'supplier-9', itemNumber: 'BW-801', name: 'TV Unit', basePrice: 410, options: { size: ['120cm', '150cm', '180cm'], finish: ['Oak', 'Walnut', 'Black'] }},
  { id: 'p20', supplierId: 'supplier-9', itemNumber: 'BW-802', name: 'Media Console', basePrice: 365, options: { size: ['100cm', '120cm'], finish: ['Oak', 'White'] }},
  { id: 'p21', supplierId: 'supplier-10', itemNumber: 'AQ-901', name: 'Conference Table', basePrice: 720, options: { size: ['2m', '2.5m', '3m'], finish: ['Oak', 'Walnut', 'White'] }},
  { id: 'p22', supplierId: 'supplier-10', itemNumber: 'AQ-902', name: 'Conference Chair', basePrice: 215, options: { size: ['Standard'], finish: ['Black', 'Grey', 'Brown'] }}
];
