// Mock data representing the Spring Boot backend entities

export interface Supplier {
  supplierId: number;
  supplierName: string;
  contactPerson: string;
  email: string;
  phone: string;
  address: string;
  active: boolean;
}

export interface Product {
  productId: number;
  productName: string;
  categoryId: number;
  sku: string;
  description: string;
  unitPrice: number;
  unit: string;
  active: boolean;
}

export interface Category {
  categoryId: number;
  categoryName: string;
  description: string;
}

export interface OrderItem {
  orderItemId: number;
  orderId: number;
  productId: number;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  productName?: string;
  sku?: string;
}

export interface PendingApproval {
  approvalId: number;
  orderId: number;
  approverRole: string;
  approverName: string;
  status: 'pending' | 'approved' | 'rejected';
  actionDate: string;
  notes: string;
}

export interface PurchaseOrder {
  orderId: number;
  supplierId: number;
  orderDate: string;
  deliveryDate: string;
  totalAmount: number;
  status: 'draft' | 'pending' | 'approved' | 'rejected' | 'completed' | 'cancelled';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  requestedBy: string;
  approvedBy?: string;
  rejectionReason?: string;
  items: OrderItem[];
  pendingApprovals: PendingApproval[];
  supplierName?: string;
}

export interface InventoryItem {
  inventoryId: number;
  productId: number;
  itemName: string;
  location: string;
  unit: string;
  currentStock: number;
  maxCapacity: number;
  status: 'in-stock' | 'low-stock' | 'out-of-stock' | 'overstocked';
  alertTriggered: boolean;
  lastOrdered?: string;
  preferredSupplierId?: number;
  preferredSupplierName?: string;
  lastPurchaseOrderId?: number;
  reorderLevel?: number;
  recommendedOrderQty?: number;
}

export interface LowStockProduct {
  productId: number;
  productName: string;
  currentStock: number;
  threshold: number;
  recommendedOrderQty: number;
}

export interface ReorderRequest {
  requestId: number;
  productId: number;
  requestedBy: string;
  requestedOn: string;
  status: 'pending' | 'approved' | 'converted' | 'rejected';
  quantityNeeded: number;
  justification: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  productName?: string;
}

export interface ReorderConversionAudit {
  auditId: number;
  requestId: number;
  convertedBy: string;
  convertedOn: string;
  notes: string;
}

export interface QuotationItem {
  quotationItemId: number;
  quotationId: number;
  productId: number;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  warranty?: string;
  notes?: string;
  productName?: string;
}

export interface Quotation {
  quotationId: number;
  rfqNumber: string;
  supplierId: number;
  totalPrice: number;
  deliveryTimeline: string;
  validityDate: string;
  status: 'pending' | 'accepted' | 'rejected' | 'expired';
  submittedOn: string;
  items: QuotationItem[];
  supplierName?: string;
}

export interface BudgetSummary {
  id: number;
  department: string;
  fiscalPeriod: string;
  allocatedBudget: number;
  committedSpend: number;
  variance: number;
  approvalStatus: 'approved' | 'pending' | 'rejected';
}

export interface Invoice {
  invoiceId: number;
  purchaseOrderId: number;
  supplierId: number;
  invoiceNumber: string;
  issuedDate: string;
  dueDate: string;
  amount: number;
  status: 'pending' | 'paid' | 'overdue' | 'cancelled';
  paymentDate?: string;
  approvedBy?: string;
  notes?: string;
  supplierName?: string;
}

// Mock data
export const mockCategories: Category[] = [
  { categoryId: 1, categoryName: 'Electronics', description: 'Electronic components and devices' },
  { categoryId: 2, categoryName: 'Office Supplies', description: 'General office supplies' },
  { categoryId: 3, categoryName: 'Raw Materials', description: 'Manufacturing raw materials' },
  { categoryId: 4, categoryName: 'Equipment', description: 'Industrial equipment' },
  { categoryId: 5, categoryName: 'Safety', description: 'Safety equipment and supplies' },
];

export const mockSuppliers: Supplier[] = [
  {
    supplierId: 1,
    supplierName: 'TechPro Solutions',
    contactPerson: 'John Smith',
    email: 'john@techpro.com',
    phone: '+1-555-0101',
    address: '123 Tech Street, San Francisco, CA 94105',
    active: true,
  },
  {
    supplierId: 2,
    supplierName: 'Global Supplies Inc',
    contactPerson: 'Sarah Johnson',
    email: 'sarah@globalsupplies.com',
    phone: '+1-555-0102',
    address: '456 Supply Ave, New York, NY 10001',
    active: true,
  },
  {
    supplierId: 3,
    supplierName: 'Industrial Partners Ltd',
    contactPerson: 'Michael Chen',
    email: 'michael@industrial.com',
    phone: '+1-555-0103',
    address: '789 Industrial Blvd, Chicago, IL 60601',
    active: true,
  },
  {
    supplierId: 4,
    supplierName: 'QuickOffice Corp',
    contactPerson: 'Emily Davis',
    email: 'emily@quickoffice.com',
    phone: '+1-555-0104',
    address: '321 Office Park, Boston, MA 02101',
    active: false,
  },
  {
    supplierId: 5,
    supplierName: 'SafetyFirst Equipment',
    contactPerson: 'Robert Wilson',
    email: 'robert@safetyfirst.com',
    phone: '+1-555-0105',
    address: '654 Safety Lane, Seattle, WA 98101',
    active: true,
  },
];

export const mockProducts: Product[] = [
  {
    productId: 1,
    productName: 'Industrial Laptop',
    categoryId: 1,
    sku: 'ELEC-LAP-001',
    description: 'Ruggedized laptop for industrial use',
    unitPrice: 1200.00,
    unit: 'piece',
    active: true,
  },
  {
    productId: 2,
    productName: 'A4 Paper (500 sheets)',
    categoryId: 2,
    sku: 'OFF-PAP-002',
    description: 'Premium A4 white paper',
    unitPrice: 8.50,
    unit: 'ream',
    active: true,
  },
  {
    productId: 3,
    productName: 'Steel Rods (5m)',
    categoryId: 3,
    sku: 'RAW-STL-003',
    description: 'High-grade steel construction rods',
    unitPrice: 45.00,
    unit: 'piece',
    active: true,
  },
  {
    productId: 4,
    productName: 'Safety Helmet',
    categoryId: 5,
    sku: 'SAF-HLM-004',
    description: 'Industrial safety helmet',
    unitPrice: 35.00,
    unit: 'piece',
    active: true,
  },
  {
    productId: 5,
    productName: 'Hydraulic Press',
    categoryId: 4,
    sku: 'EQP-HYD-005',
    description: '50-ton hydraulic press',
    unitPrice: 15000.00,
    unit: 'piece',
    active: true,
  },
  {
    productId: 6,
    productName: 'USB Flash Drive 32GB',
    categoryId: 1,
    sku: 'ELEC-USB-006',
    description: 'High-speed USB 3.0 flash drive',
    unitPrice: 12.00,
    unit: 'piece',
    active: true,
  },
  {
    productId: 7,
    productName: 'Printer Toner Cartridge',
    categoryId: 2,
    sku: 'OFF-TNR-007',
    description: 'Compatible with HP LaserJet series',
    unitPrice: 85.00,
    unit: 'piece',
    active: true,
  },
  {
    productId: 8,
    productName: 'Safety Gloves (Pair)',
    categoryId: 5,
    sku: 'SAF-GLV-008',
    description: 'Cut-resistant safety gloves',
    unitPrice: 15.00,
    unit: 'pair',
    active: true,
  },
];

export const mockPurchaseOrders: PurchaseOrder[] = [
  {
    orderId: 1001,
    supplierId: 1,
    supplierName: 'TechPro Solutions',
    orderDate: '2025-10-10T09:30:00',
    deliveryDate: '2025-10-25',
    totalAmount: 14400.00,
    status: 'pending',
    priority: 'high',
    requestedBy: 'Jane Cooper',
    items: [
      { orderItemId: 1, orderId: 1001, productId: 1, quantity: 12, unitPrice: 1200.00, lineTotal: 14400.00, productName: 'Industrial Laptop', sku: 'ELEC-LAP-001' },
    ],
    pendingApprovals: [
      { approvalId: 1, orderId: 1001, approverRole: 'Manager', approverName: 'David Miller', status: 'pending', actionDate: '2025-10-10T10:00:00', notes: 'Awaiting manager approval' },
    ],
  },
  {
    orderId: 1002,
    supplierId: 2,
    supplierName: 'Global Supplies Inc',
    orderDate: '2025-10-12T14:15:00',
    deliveryDate: '2025-10-20',
    totalAmount: 425.00,
    status: 'approved',
    priority: 'medium',
    requestedBy: 'Tom Anderson',
    approvedBy: 'David Miller',
    items: [
      { orderItemId: 2, orderId: 1002, productId: 2, quantity: 50, unitPrice: 8.50, lineTotal: 425.00, productName: 'A4 Paper (500 sheets)', sku: 'OFF-PAP-002' },
    ],
    pendingApprovals: [
      { approvalId: 2, orderId: 1002, approverRole: 'Manager', approverName: 'David Miller', status: 'approved', actionDate: '2025-10-12T15:00:00', notes: 'Approved' },
    ],
  },
  {
    orderId: 1003,
    supplierId: 3,
    supplierName: 'Industrial Partners Ltd',
    orderDate: '2025-10-08T11:00:00',
    deliveryDate: '2025-11-05',
    totalAmount: 15900.00,
    status: 'approved',
    priority: 'urgent',
    requestedBy: 'Sarah Williams',
    approvedBy: 'David Miller',
    items: [
      { orderItemId: 3, orderId: 1003, productId: 3, quantity: 200, unitPrice: 45.00, lineTotal: 9000.00, productName: 'Steel Rods (5m)', sku: 'RAW-STL-003' },
      { orderItemId: 4, orderId: 1003, productId: 4, quantity: 150, unitPrice: 35.00, lineTotal: 5250.00, productName: 'Safety Helmet', sku: 'SAF-HLM-004' },
      { orderItemId: 5, orderId: 1003, productId: 8, quantity: 50, unitPrice: 15.00, lineTotal: 750.00, productName: 'Safety Gloves (Pair)', sku: 'SAF-GLV-008' },
    ],
    pendingApprovals: [
      { approvalId: 3, orderId: 1003, approverRole: 'Manager', approverName: 'David Miller', status: 'approved', actionDate: '2025-10-08T12:00:00', notes: 'Urgent - approved immediately' },
    ],
  },
  {
    orderId: 1004,
    supplierId: 1,
    supplierName: 'TechPro Solutions',
    orderDate: '2025-10-05T08:45:00',
    deliveryDate: '2025-10-18',
    totalAmount: 1020.00,
    status: 'completed',
    priority: 'low',
    requestedBy: 'Mike Brown',
    approvedBy: 'David Miller',
    items: [
      { orderItemId: 6, orderId: 1004, productId: 6, quantity: 85, unitPrice: 12.00, lineTotal: 1020.00, productName: 'USB Flash Drive 32GB', sku: 'ELEC-USB-006' },
    ],
    pendingApprovals: [
      { approvalId: 4, orderId: 1004, approverRole: 'Manager', approverName: 'David Miller', status: 'approved', actionDate: '2025-10-05T09:30:00', notes: 'Approved' },
    ],
  },
  {
    orderId: 1005,
    supplierId: 2,
    supplierName: 'Global Supplies Inc',
    orderDate: '2025-10-15T10:20:00',
    deliveryDate: '2025-10-28',
    totalAmount: 850.00,
    status: 'rejected',
    priority: 'medium',
    requestedBy: 'Lisa Chen',
    rejectionReason: 'Budget constraints for this quarter',
    items: [
      { orderItemId: 7, orderId: 1005, productId: 7, quantity: 10, unitPrice: 85.00, lineTotal: 850.00, productName: 'Printer Toner Cartridge', sku: 'OFF-TNR-007' },
    ],
    pendingApprovals: [
      { approvalId: 5, orderId: 1005, approverRole: 'Manager', approverName: 'David Miller', status: 'rejected', actionDate: '2025-10-15T11:00:00', notes: 'Budget constraints' },
    ],
  },
  {
    orderId: 1006,
    supplierId: 5,
    supplierName: 'SafetyFirst Equipment',
    orderDate: '2025-10-16T13:00:00',
    deliveryDate: '2025-11-01',
    totalAmount: 2250.00,
    status: 'draft',
    priority: 'medium',
    requestedBy: 'Alex Martinez',
    items: [
      { orderItemId: 8, orderId: 1006, productId: 4, quantity: 50, unitPrice: 35.00, lineTotal: 1750.00, productName: 'Safety Helmet', sku: 'SAF-HLM-004' },
      { orderItemId: 9, orderId: 1006, productId: 8, quantity: 25, unitPrice: 15.00, lineTotal: 375.00, productName: 'Safety Gloves (Pair)', sku: 'SAF-GLV-008' },
    ],
    pendingApprovals: [],
  },
];

export const mockInventoryItems: InventoryItem[] = [
  {
    inventoryId: 1,
    productId: 1,
    itemName: 'Industrial Laptop',
    location: 'Warehouse A - Shelf 12',
    unit: 'piece',
    currentStock: 45,
    maxCapacity: 100,
    status: 'in-stock',
    alertTriggered: false,
    lastOrdered: '2025-09-15',
    preferredSupplierId: 1,
    preferredSupplierName: 'TechPro Solutions',
    lastPurchaseOrderId: 1001,
  },
  {
    inventoryId: 2,
    productId: 2,
    itemName: 'A4 Paper (500 sheets)',
    location: 'Storage Room B',
    unit: 'ream',
    currentStock: 150,
    maxCapacity: 500,
    status: 'in-stock',
    alertTriggered: false,
    lastOrdered: '2025-10-01',
    preferredSupplierId: 2,
    preferredSupplierName: 'Global Supplies Inc',
  },
  {
    inventoryId: 3,
    productId: 3,
    itemName: 'Steel Rods (5m)',
    location: 'Warehouse C - Bay 5',
    unit: 'piece',
    currentStock: 25,
    maxCapacity: 500,
    status: 'low-stock',
    alertTriggered: true,
    lastOrdered: '2025-08-20',
    preferredSupplierId: 3,
    preferredSupplierName: 'Industrial Partners Ltd',
    lastPurchaseOrderId: 1003,
  },
  {
    inventoryId: 4,
    productId: 4,
    itemName: 'Safety Helmet',
    location: 'Safety Equipment Room',
    unit: 'piece',
    currentStock: 8,
    maxCapacity: 200,
    status: 'low-stock',
    alertTriggered: true,
    lastOrdered: '2025-09-10',
    preferredSupplierId: 5,
    preferredSupplierName: 'SafetyFirst Equipment',
  },
  {
    inventoryId: 5,
    productId: 5,
    itemName: 'Hydraulic Press',
    location: 'Equipment Yard',
    unit: 'piece',
    currentStock: 2,
    maxCapacity: 5,
    status: 'in-stock',
    alertTriggered: false,
    lastOrdered: '2025-06-15',
    preferredSupplierId: 3,
    preferredSupplierName: 'Industrial Partners Ltd',
  },
  {
    inventoryId: 6,
    productId: 6,
    itemName: 'USB Flash Drive 32GB',
    location: 'IT Storage',
    unit: 'piece',
    currentStock: 0,
    maxCapacity: 100,
    status: 'out-of-stock',
    alertTriggered: true,
    lastOrdered: '2025-09-28',
    preferredSupplierId: 1,
    preferredSupplierName: 'TechPro Solutions',
    lastPurchaseOrderId: 1004,
  },
  {
    inventoryId: 7,
    productId: 7,
    itemName: 'Printer Toner Cartridge',
    location: 'Office Supplies',
    unit: 'piece',
    currentStock: 35,
    maxCapacity: 50,
    status: 'in-stock',
    alertTriggered: false,
    lastOrdered: '2025-09-25',
    preferredSupplierId: 2,
    preferredSupplierName: 'Global Supplies Inc',
  },
  {
    inventoryId: 8,
    productId: 8,
    itemName: 'Safety Gloves (Pair)',
    location: 'Safety Equipment Room',
    unit: 'pair',
    currentStock: 12,
    maxCapacity: 150,
    status: 'low-stock',
    alertTriggered: true,
    lastOrdered: '2025-09-05',
    preferredSupplierId: 5,
    preferredSupplierName: 'SafetyFirst Equipment',
  },
];

export const mockLowStockProducts: LowStockProduct[] = [
  { productId: 3, productName: 'Steel Rods (5m)', currentStock: 25, threshold: 50, recommendedOrderQty: 150 },
  { productId: 4, productName: 'Safety Helmet', currentStock: 8, threshold: 20, recommendedOrderQty: 100 },
  { productId: 6, productName: 'USB Flash Drive 32GB', currentStock: 0, threshold: 10, recommendedOrderQty: 50 },
  { productId: 8, productName: 'Safety Gloves (Pair)', currentStock: 12, threshold: 30, recommendedOrderQty: 75 },
];

export const mockReorderRequests: ReorderRequest[] = [
  {
    requestId: 1,
    productId: 6,
    productName: 'USB Flash Drive 32GB',
    requestedBy: 'IT Department',
    requestedOn: '2025-10-16T09:00:00',
    status: 'pending',
    quantityNeeded: 50,
    justification: 'Out of stock - needed for new employee onboarding',
    priority: 'high',
  },
  {
    requestId: 2,
    productId: 3,
    productName: 'Steel Rods (5m)',
    requestedBy: 'Production Team',
    requestedOn: '2025-10-15T14:30:00',
    status: 'approved',
    quantityNeeded: 150,
    justification: 'Low stock - upcoming production schedule',
    priority: 'urgent',
  },
  {
    requestId: 3,
    productId: 8,
    productName: 'Safety Gloves (Pair)',
    requestedBy: 'Safety Officer',
    requestedOn: '2025-10-14T11:00:00',
    status: 'converted',
    quantityNeeded: 75,
    justification: 'Below safety stock threshold',
    priority: 'medium',
  },
];

export const mockQuotations: Quotation[] = [
  {
    quotationId: 1,
    rfqNumber: 'RFQ-2025-001',
    supplierId: 1,
    supplierName: 'TechPro Solutions',
    totalPrice: 13200.00,
    deliveryTimeline: '15 days',
    validityDate: '2025-11-01',
    status: 'pending',
    submittedOn: '2025-10-14T10:00:00',
    items: [
      { quotationItemId: 1, quotationId: 1, productId: 1, productName: 'Industrial Laptop', quantity: 12, unitPrice: 1100.00, totalPrice: 13200.00, warranty: '2 years', notes: 'Bulk discount applied' },
    ],
  },
  {
    quotationId: 2,
    rfqNumber: 'RFQ-2025-001',
    supplierId: 2,
    supplierName: 'Global Supplies Inc',
    totalPrice: 14100.00,
    deliveryTimeline: '20 days',
    validityDate: '2025-10-30',
    status: 'pending',
    submittedOn: '2025-10-14T14:30:00',
    items: [
      { quotationItemId: 2, quotationId: 2, productId: 1, productName: 'Industrial Laptop', quantity: 12, unitPrice: 1175.00, totalPrice: 14100.00, warranty: '1 year', notes: 'Standard pricing' },
    ],
  },
  {
    quotationId: 3,
    rfqNumber: 'RFQ-2025-002',
    supplierId: 5,
    supplierName: 'SafetyFirst Equipment',
    totalPrice: 4500.00,
    deliveryTimeline: '10 days',
    validityDate: '2025-11-15',
    status: 'accepted',
    submittedOn: '2025-10-12T09:00:00',
    items: [
      { quotationItemId: 3, quotationId: 3, productId: 4, productName: 'Safety Helmet', quantity: 100, unitPrice: 32.00, totalPrice: 3200.00, warranty: 'N/A', notes: 'Certified equipment' },
      { quotationItemId: 4, quotationId: 3, productId: 8, productName: 'Safety Gloves (Pair)', quantity: 100, unitPrice: 13.00, totalPrice: 1300.00, warranty: 'N/A', notes: 'Cut-resistant level 5' },
    ],
  },
];

export const mockBudgetSummary: BudgetSummary[] = [
  { id: 1, department: 'IT', fiscalPeriod: 'Q4 2025', allocatedBudget: 150000, committedSpend: 98500, variance: 51500, approvalStatus: 'approved' },
  { id: 2, department: 'Operations', fiscalPeriod: 'Q4 2025', allocatedBudget: 500000, committedSpend: 487200, variance: 12800, approvalStatus: 'approved' },
  { id: 3, department: 'Safety', fiscalPeriod: 'Q4 2025', allocatedBudget: 75000, committedSpend: 62300, variance: 12700, approvalStatus: 'approved' },
  { id: 4, department: 'Administration', fiscalPeriod: 'Q4 2025', allocatedBudget: 50000, committedSpend: 28400, variance: 21600, approvalStatus: 'approved' },
  { id: 5, department: 'Production', fiscalPeriod: 'Q4 2025', allocatedBudget: 800000, committedSpend: 756000, variance: 44000, approvalStatus: 'approved' },
];

export const mockInvoices: Invoice[] = [
  {
    invoiceId: 1,
    purchaseOrderId: 1004,
    supplierId: 1,
    supplierName: 'TechPro Solutions',
    invoiceNumber: 'INV-2025-0345',
    issuedDate: '2025-10-06',
    dueDate: '2025-11-05',
    amount: 1020.00,
    status: 'paid',
    paymentDate: '2025-10-15',
    approvedBy: 'Finance Manager',
    notes: 'Paid via bank transfer',
  },
  {
    invoiceId: 2,
    purchaseOrderId: 1002,
    supplierId: 2,
    supplierName: 'Global Supplies Inc',
    invoiceNumber: 'INV-2025-0346',
    issuedDate: '2025-10-13',
    dueDate: '2025-11-12',
    amount: 425.00,
    status: 'pending',
    approvedBy: 'Finance Manager',
    notes: 'Awaiting payment processing',
  },
  {
    invoiceId: 3,
    purchaseOrderId: 1003,
    supplierId: 3,
    supplierName: 'Industrial Partners Ltd',
    invoiceNumber: 'INV-2025-0347',
    issuedDate: '2025-10-09',
    dueDate: '2025-10-25',
    amount: 15900.00,
    status: 'overdue',
    approvedBy: 'Finance Manager',
    notes: 'Payment delayed - requires urgent attention',
  },
  {
    invoiceId: 4,
    purchaseOrderId: 1001,
    supplierId: 1,
    supplierName: 'TechPro Solutions',
    invoiceNumber: 'INV-2025-0348',
    issuedDate: '2025-10-11',
    dueDate: '2025-11-10',
    amount: 14400.00,
    status: 'pending',
    approvedBy: 'Finance Manager',
    notes: 'PO pending approval',
  },
];
