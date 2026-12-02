export interface AdminProduct {
  id: string;
  slug: string;
  name: string;
  category: 'decor' | 'lighting' | 'sacred' | 'accessories' | 'gifts';
  price: number;
  originalPrice?: number;
  material: string;
  dimensions: string;
  leadTime: string;
  description: string;
  colorGradient: string;
  iconName: string;
  imageUrl?: string;
  colors: string[];
  inStock: boolean;
  badge?: string;
  rating?: number;
  reviewsCount?: number;
  stockQuantity: number;
  salesCount: number;
}

export interface OrderItem {
  id: string;
  name: string;
  variant?: string;
  price: number;
  qty: number;
  imageUrl?: string;
}

export interface AdminOrder {
  id: string;
  date: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  shippingAddress: string;
  city: string;
  pincode: string;
  notes?: string;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  grandTotal: number;
  paymentMethod: 'UPI' | 'Card' | 'COD';
  paymentStatus: 'Paid' | 'Pending Verification' | 'COD Pending';
  orderStatus: 'Pending' | 'Slicing' | 'In Print Queue' | 'Quality Inspected' | 'Dispatched' | 'Delivered';
  printAssignedTo?: string;
  trackingNumber?: string;
}

export interface CustomEnquiry {
  id: string;
  date: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  productReference?: string;
  fileAttachmentName?: string;
  fileSize?: string;
  estimatedGrams?: number;
  materialRequested: string;
  quantity: number;
  projectDetails: string;
  status: 'New Quote' | 'CAD Reviewing' | 'Quote Sent' | 'Approved' | 'Printing' | 'Completed';
  quotedPrice?: number;
  googleSheetsSynced: boolean;
}

export interface PaymentGatewaySettings {
  razorpay: {
    enabled: boolean;
    keyId: string;
    testMode: boolean;
  };
  cashfree: {
    enabled: boolean;
    appId: string;
    testMode: boolean;
  };
  upiDirect: {
    enabled: boolean;
    upiId: string;
    accountName: string;
    qrNote: string;
  };
  cod: {
    enabled: boolean;
    maxLimit: number;
    advanceRequiredPercent: number;
  };
  taxation: {
    gstEnabled: boolean;
    gstRatePercent: number;
    gstin: string;
    legalBusinessName: string;
  };
  shipping: {
    freeShippingThreshold: number;
    standardCourierFee: number;
    expressDeliveryFee: number;
    dispatchCity: string;
  };
}

export interface PrinterMachine {
  id: string;
  name: string;
  type: 'CoreXY FDM' | 'SLA Resin' | 'High-Speed FDM';
  buildVolume: string;
  status: 'Printing' | 'Idle' | 'Maintenance' | 'Calibrating';
  currentJob?: string;
  currentOrderRef?: string;
  currentProgress?: number;
  bedTemp: number;
  targetBedTemp: number;
  nozzleTemp: number;
  targetNozzleTemp: number;
  filamentRemainingPercent: number;
  filamentType: string;
  filamentColor: string;
  timeRemaining?: string;
}

// Initial synced catalog products matching website
export const INITIAL_PRODUCTS: AdminProduct[] = [
  {
    id: 'prod-vase',
    slug: 'geometric-spiral-fluted-vase',
    name: 'Geometric Spiral Fluted Vase',
    category: 'decor',
    price: 449,
    originalPrice: 699,
    material: 'PLA+ Matte Finish',
    dimensions: '180 × 85 × 85 mm',
    leadTime: '24 Hours',
    description: 'Generative algorithm fluted vase with continuous spiral toolpaths. Watertight design calibrated for dried botanicals and minimalist interior desks.',
    colorGradient: 'linear-gradient(135deg, #0A0D14, #1E293B)',
    iconName: 'Feather',
    imageUrl: '/images/products/spiral_fluted_vase.jpg',
    colors: ['Silk Gold', 'Matte White', 'Obsidian Black', 'Sage Green'],
    inStock: true,
    badge: 'Popular',
    rating: 4.9,
    reviewsCount: 38,
    stockQuantity: 42,
    salesCount: 148
  },
  {
    id: 'prod-idol',
    slug: 'divine-ganesha-sacred-sculpture',
    name: 'Divine Ganesha Sacred Sculpture',
    category: 'sacred',
    price: 899,
    originalPrice: 1299,
    material: 'Marble PLA / Ultra Tough Resin',
    dimensions: '120 × 95 × 80 mm',
    leadTime: '24 Hours',
    description: 'Sub-millimeter micro-layer geometry capturing sacred temple iconographic details. Available in authentic stone texture and premium warm brass sheen.',
    colorGradient: 'linear-gradient(135deg, #D97706, #F59E0B)',
    iconName: 'Sun',
    imageUrl: '/images/products/cultural_deity_idol.jpg',
    colors: ['Stone White', 'Brass Sheen', 'Matte Sandstone'],
    inStock: true,
    badge: 'Best Seller',
    rating: 5.0,
    reviewsCount: 74,
    stockQuantity: 28,
    salesCount: 295
  },
  {
    id: 'prod-lamp',
    slug: 'voronoi-ambient-desk-lamp',
    name: 'Voronoi Ambient Desk Lamp',
    category: 'lighting',
    price: 1299,
    originalPrice: 1799,
    material: 'Translucent PETG & Warm LED',
    dimensions: '210 × 110 × 110 mm',
    leadTime: '48 Hours',
    description: 'Cellular lattice structure designed with mathematical Voronoi tessellations. Casts calming geometric radial shadow projections with integrated USB-C warm LED light core.',
    colorGradient: 'linear-gradient(135deg, #84CC16, #4D7C0F)',
    iconName: 'Lamp',
    imageUrl: '/images/products/voronoi_ambient_lamp.jpg',
    colors: ['Pure White LED', 'Warm Amber LED'],
    inStock: true,
    badge: 'Featured',
    rating: 4.8,
    reviewsCount: 52,
    stockQuantity: 15,
    salesCount: 112
  },
  {
    id: 'prod-stand',
    slug: 'parametric-cantilever-headphone-stand',
    name: 'Parametric Cantilever Headphone Stand',
    category: 'accessories',
    price: 749,
    originalPrice: 999,
    material: 'Reinforced Carbon PLA+',
    dimensions: '260 × 130 × 110 mm',
    leadTime: '24 Hours',
    description: 'High-rigidity counterbalanced arch engineered to cradle audio headphones without headband foam compression. Integrated underside cable spool organizer.',
    colorGradient: 'linear-gradient(135deg, #0F172A, #334155)',
    iconName: 'Headphones',
    imageUrl: '/images/products/modular_headphone_stand.jpg',
    colors: ['Matte Obsidian', 'Stealth Grey', 'Cyberpunk Lime'],
    inStock: true,
    badge: 'Industrial Grade',
    rating: 4.9,
    reviewsCount: 45,
    stockQuantity: 34,
    salesCount: 96
  },
  {
    id: 'prod-litho',
    slug: 'custom-lithophane-backlit-memory-box',
    name: 'Custom Lithophane Backlit Memory Box',
    category: 'gifts',
    price: 1499,
    originalPrice: 1999,
    material: 'Precision Optical White Resin',
    dimensions: '150 × 110 × 45 mm',
    leadTime: '48 Hours',
    description: 'Photographic relief sculpture that transforms into high-resolution illuminated portraits when backlit. USB-C powered with calibrated grayscale thickness grading.',
    colorGradient: 'linear-gradient(135deg, #1E1B4B, #4338CA)',
    iconName: 'Moon',
    imageUrl: '/images/products/lithophane_photo_box.jpg',
    colors: ['Warm Backlight', 'Pure White LED'],
    inStock: true,
    badge: 'Memorable Gift',
    rating: 5.0,
    reviewsCount: 91,
    stockQuantity: 20,
    salesCount: 184
  },
  {
    id: 'prod-hex',
    slug: 'hexagonal-modular-desk-organizer',
    name: 'Hexagonal Modular Desk Organizer',
    category: 'accessories',
    price: 349,
    originalPrice: 499,
    material: 'Bio-Polymer PLA',
    dimensions: '140 × 120 × 90 mm',
    leadTime: '24 Hours',
    description: 'Interlocking honeycomb modules for stationery, SD cards, USB drives, and calipers. Magnetic side docking for infinite desk layout modularity.',
    colorGradient: 'linear-gradient(135deg, #065F46, #047857)',
    iconName: 'Grid',
    imageUrl: '/images/products/hex_desk_organizer.jpg',
    colors: ['Matte Obsidian', 'Slate Grey', 'Mint Green'],
    inStock: true,
    badge: 'Best Value',
    rating: 4.7,
    reviewsCount: 29,
    stockQuantity: 60,
    salesCount: 210
  },
  {
    id: 'prod-keychain',
    slug: 'custom-embossed-typographic-keychains',
    name: 'Custom Typographic Keychains (Pack of 3)',
    category: 'gifts',
    price: 299,
    originalPrice: 399,
    material: 'Dual-Color Fused PETG',
    dimensions: '65 × 18 × 6 mm each',
    leadTime: '24 Hours',
    description: 'Industrial dual-color fused typography. Impervious to pocket wear, car keys, and water. Perfect everyday carry accessory or personalized token.',
    colorGradient: 'linear-gradient(135deg, #0284C7, #0EA5E9)',
    iconName: 'Key',
    imageUrl: '/images/products/bespoke_keychains.jpg',
    colors: ['Matte Black / Lime', 'Navy / White', 'Red / White'],
    inStock: true,
    badge: 'Express Print',
    rating: 4.8,
    reviewsCount: 82,
    stockQuantity: 120,
    salesCount: 340
  }
];

export const INITIAL_ORDERS: AdminOrder[] = [];

export const INITIAL_ENQUIRIES: CustomEnquiry[] = [];

export const INITIAL_PAYMENT_SETTINGS: PaymentGatewaySettings = {
  razorpay: {
    enabled: true,
    keyId: 'rzp_live_9a8bc7d6e5f4g3',
    testMode: false
  },
  cashfree: {
    enabled: true,
    appId: 'CF_APP_99182371',
    testMode: false
  },
  upiDirect: {
    enabled: true,
    upiId: 'namma3dlab@icici',
    accountName: 'Namma 3D Lab Additive Tech LLP',
    qrNote: 'Zero gateway surcharge direct business account'
  },
  cod: {
    enabled: true,
    maxLimit: 3000,
    advanceRequiredPercent: 0
  },
  taxation: {
    gstEnabled: true,
    gstRatePercent: 18,
    gstin: '29AABCN3381D1ZX',
    legalBusinessName: 'Namma 3D Lab Rapid Additive Engineering'
  },
  shipping: {
    freeShippingThreshold: 499,
    standardCourierFee: 50,
    expressDeliveryFee: 120,
    dispatchCity: 'Bangalore (Indiranagar Lab)'
  }
};

export const INITIAL_PRINTERS: PrinterMachine[] = [];
