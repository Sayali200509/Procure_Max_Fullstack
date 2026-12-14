import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode, Dispatch, SetStateAction } from 'react';
import {
  PurchaseOrder,
  Supplier,
  Product,
  Category,
  InventoryItem,
  LowStockProduct,
  ReorderRequest,
  Quotation,
  Invoice,
  BudgetSummary,
} from './mockData';
import { toast } from 'sonner@2.0.3';
import { useRole } from './roleContext';
import { api, ApiError } from './apiClient';

interface DataContextType {
  // Loading state
  dataLoading: boolean;
  refreshData: () => Promise<void>;

  // Purchase Orders
  purchaseOrders: PurchaseOrder[];
  addPurchaseOrder: (order: Partial<PurchaseOrder>) => void;
  updatePurchaseOrder: (orderId: number, updates: Partial<PurchaseOrder>) => void;
  deletePurchaseOrder: (orderId: number) => void;
  approvePurchaseOrder: (orderId: number, approverName: string, notes?: string) => void;
  rejectPurchaseOrder: (orderId: number, reason: string, approverName: string) => void;

  // Suppliers
  suppliers: Supplier[];
  addSupplier: (supplier: Partial<Supplier>) => void;
  updateSupplier: (supplierId: number, updates: Partial<Supplier>) => void;
  deleteSupplier: (supplierId: number) => void;

  // Categories (read-only reference data)
  categories: Category[];

  // Products
  products: Product[];
  addProduct: (product: Partial<Product>) => void;
  updateProduct: (productId: number, updates: Partial<Product>) => void;
  deleteProduct: (productId: number) => void;

  // Inventory
  inventoryItems: InventoryItem[];
  lowStockProducts: LowStockProduct[];
  addInventoryItem: (item: Partial<InventoryItem>) => void;
  updateInventoryItem: (inventoryId: number, updates: Partial<InventoryItem>) => void;
  deleteInventoryItem: (inventoryId: number) => void;

  // Reorder Requests
  reorderRequests: ReorderRequest[];
  addReorderRequest: (request: Partial<ReorderRequest>) => void;
  updateReorderRequest: (requestId: number, updates: Partial<ReorderRequest>) => void;
  deleteReorderRequest: (requestId: number) => void;
  approveReorderRequest: (requestId: number) => void;
  rejectReorderRequest: (requestId: number) => void;
  convertReorderToPO: (requestId: number) => void;

  // Quotations
  quotations: Quotation[];
  addQuotation: (quotation: Partial<Quotation>) => void;
  updateQuotation: (quotationId: number, updates: Partial<Quotation>) => void;
  deleteQuotation: (quotationId: number) => void;
  acceptQuotation: (quotationId: number) => void;
  rejectQuotation: (quotationId: number) => void;

  // Invoices
  invoices: Invoice[];
  addInvoice: (invoice: Partial<Invoice>) => void;
  updateInvoice: (invoiceId: number, updates: Partial<Invoice>) => void;
  deleteInvoice: (invoiceId: number) => void;
  recordPayment: (invoiceId: number, paymentDate: string, notes?: string) => void;

  // Budget
  budgetSummaries: BudgetSummary[];
  updateBudgetSummary: (id: number, updates: Partial<BudgetSummary>) => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

// Insert-or-replace by id key; used to reconcile local state with what the server returned.
function upsert<T>(set: Dispatch<SetStateAction<T[]>>, key: keyof T, item: T) {
  set(prev =>
    prev.some(x => x[key] === item[key]) ? prev.map(x => (x[key] === item[key] ? item : x)) : [...prev, item]
  );
}
function drop<T>(set: Dispatch<SetStateAction<T[]>>, key: keyof T, id: number) {
  set(prev => prev.filter(x => x[key] !== id));
}

const errMsg = (e: unknown) => (e instanceof Error ? e.message : 'Something went wrong');

export function DataProvider({ children }: { children: ReactNode }) {
  const { currentUser } = useRole();

  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>([]);
  const [reorderRequests, setReorderRequests] = useState<ReorderRequest[]>([]);
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [budgetSummaries, setBudgetSummaries] = useState<BudgetSummary[]>([]);
  const [dataLoading, setDataLoading] = useState(false);

  // Load everything the signed-in role is allowed to see. A 403 for a collection simply
  // means this role has no access to it, so that collection stays empty.
  const refreshData = useCallback(async () => {
    setDataLoading(true);
    const results = await Promise.allSettled([
      api.purchaseOrders.getAll(),
      api.suppliers.getAll(),
      api.categories.getAll(),
      api.products.getAll(),
      api.inventory.getAll(),
      api.reorders.getAll(),
      api.quotations.getAll(),
      api.invoices.getAll(),
      api.budgets.getAll(),
    ]);
    const val = <T,>(r: PromiseSettledResult<T[]>): T[] => (r.status === 'fulfilled' ? r.value : []);
    setPurchaseOrders(val(results[0] as PromiseSettledResult<PurchaseOrder[]>));
    setSuppliers(val(results[1] as PromiseSettledResult<Supplier[]>));
    setCategories(val(results[2] as PromiseSettledResult<Category[]>));
    setProducts(val(results[3] as PromiseSettledResult<Product[]>));
    setInventoryItems(val(results[4] as PromiseSettledResult<InventoryItem[]>));
    setReorderRequests(val(results[5] as PromiseSettledResult<ReorderRequest[]>));
    setQuotations(val(results[6] as PromiseSettledResult<Quotation[]>));
    setInvoices(val(results[7] as PromiseSettledResult<Invoice[]>));
    setBudgetSummaries(val(results[8] as PromiseSettledResult<BudgetSummary[]>));

    const networkFailure = results.find(
      r => r.status === 'rejected' && (r.reason as ApiError)?.status === 0
    ) as PromiseRejectedResult | undefined;
    if (networkFailure) toast.error(errMsg(networkFailure.reason));
    setDataLoading(false);
  }, []);

  useEffect(() => {
    if (currentUser) {
      refreshData();
    } else {
      setPurchaseOrders([]); setSuppliers([]); setCategories([]); setProducts([]);
      setInventoryItems([]); setReorderRequests([]); setQuotations([]); setInvoices([]);
      setBudgetSummaries([]);
    }
  }, [currentUser?.id, refreshData]);

  // Run an API call; show the success message once the server confirms, or the server's error.
  const run = async <R,>(call: () => Promise<R>, onOk: (r: R) => void, success: string) => {
    try {
      const result = await call();
      onOk(result);
      toast.success(success);
    } catch (e) {
      toast.error(errMsg(e));
    }
  };

  // Purchase Orders
  const addPurchaseOrder = (order: Partial<PurchaseOrder>) => {
    run(
      () => api.purchaseOrders.create({
        supplierId: order.supplierId,
        deliveryDate: order.deliveryDate,
        priority: order.priority,
        requestedBy: order.requestedBy,
        status: order.status,
        items: (order.items || []).map(i => ({ productId: i.productId, quantity: i.quantity, unitPrice: i.unitPrice })),
      }),
      saved => upsert(setPurchaseOrders, 'orderId', saved),
      'Purchase Order created successfully'
    );
  };

  const updatePurchaseOrder = (orderId: number, updates: Partial<PurchaseOrder>) => {
    run(
      () => api.purchaseOrders.update(orderId, updates),
      saved => upsert(setPurchaseOrders, 'orderId', saved),
      'Purchase Order updated successfully'
    );
  };

  const deletePurchaseOrder = (orderId: number) => {
    run(() => api.purchaseOrders.delete(orderId), () => drop(setPurchaseOrders, 'orderId', orderId),
      'Purchase Order deleted successfully');
  };

  // The server records the approver from the signed-in user, so approverName is informational only.
  const approvePurchaseOrder = (orderId: number, _approverName: string, notes?: string) => {
    run(
      () => api.purchaseOrders.approve(orderId, notes),
      saved => upsert(setPurchaseOrders, 'orderId', saved),
      'Purchase Order approved successfully'
    );
  };

  const rejectPurchaseOrder = (orderId: number, reason: string, _approverName: string) => {
    run(
      () => api.purchaseOrders.reject(orderId, reason),
      saved => upsert(setPurchaseOrders, 'orderId', saved),
      'Purchase Order rejected'
    );
  };

  // Suppliers
  const addSupplier = (supplier: Partial<Supplier>) => {
    run(() => api.suppliers.create({
      supplierName: supplier.supplierName || '', email: supplier.email, contactPerson: supplier.contactPerson,
      phone: supplier.phone, address: supplier.address,
    }), saved => upsert(setSuppliers, 'supplierId', saved), 'Supplier added successfully');
  };

  const updateSupplier = (supplierId: number, updates: Partial<Supplier>) => {
    run(() => api.suppliers.update(supplierId, updates), saved => upsert(setSuppliers, 'supplierId', saved),
      'Supplier updated successfully');
  };

  const deleteSupplier = (supplierId: number) => {
    run(() => api.suppliers.delete(supplierId), () => drop(setSuppliers, 'supplierId', supplierId),
      'Supplier deleted successfully');
  };

  // Products
  const addProduct = (product: Partial<Product>) => {
    run(() => api.products.create(product), saved => upsert(setProducts, 'productId', saved), 'Product added successfully');
  };
  const updateProduct = (productId: number, updates: Partial<Product>) => {
    run(() => api.products.update(productId, updates), saved => upsert(setProducts, 'productId', saved), 'Product updated successfully');
  };
  const deleteProduct = (productId: number) => {
    run(() => api.products.delete(productId), () => drop(setProducts, 'productId', productId), 'Product deleted successfully');
  };

  // Inventory (status/alert flags are calculated by the server from stock level)
  const addInventoryItem = (item: Partial<InventoryItem>) => {
    run(() => api.inventory.create(item), saved => upsert(setInventoryItems, 'inventoryId', saved), 'Inventory item added successfully');
  };
  const updateInventoryItem = (inventoryId: number, updates: Partial<InventoryItem>) => {
    run(() => api.inventory.update(inventoryId, updates), saved => upsert(setInventoryItems, 'inventoryId', saved), 'Inventory updated successfully');
  };
  const deleteInventoryItem = (inventoryId: number) => {
    run(() => api.inventory.delete(inventoryId), () => drop(setInventoryItems, 'inventoryId', inventoryId), 'Inventory item deleted successfully');
  };

  // Reorder Requests
  const addReorderRequest = (request: Partial<ReorderRequest>) => {
    run(() => api.reorders.create({
      productId: request.productId, quantityNeeded: request.quantityNeeded,
      justification: request.justification, priority: request.priority,
    }), saved => upsert(setReorderRequests, 'requestId', saved), 'Reorder request created successfully');
  };
  // Status changes go through the dedicated workflow endpoints so the server enforces the rules.
  const updateReorderRequest = (requestId: number, updates: Partial<ReorderRequest>) => {
    const current = reorderRequests.find(r => r.requestId === requestId);
    const status = updates.status;
    const workflow =
      status && current && status !== current.status
        ? status === 'approved' ? api.reorders.approve
        : status === 'rejected' ? api.reorders.reject
        : status === 'converted' ? api.reorders.convert
        : null
        : null;
    const { status: _status, ...fields } = updates;
    run(
      () => (workflow ? workflow(requestId) : api.reorders.update(requestId, fields)),
      saved => upsert(setReorderRequests, 'requestId', saved),
      'Reorder request updated successfully'
    );
  };
  const deleteReorderRequest = (requestId: number) => {
    run(() => api.reorders.delete(requestId), () => drop(setReorderRequests, 'requestId', requestId), 'Reorder request deleted successfully');
  };
  const approveReorderRequest = (requestId: number) => {
    run(() => api.reorders.approve(requestId), saved => upsert(setReorderRequests, 'requestId', saved), 'Reorder request approved');
  };
  const rejectReorderRequest = (requestId: number) => {
    run(() => api.reorders.reject(requestId), saved => upsert(setReorderRequests, 'requestId', saved), 'Reorder request rejected');
  };
  const convertReorderToPO = (requestId: number) => {
    run(() => api.reorders.convert(requestId), saved => upsert(setReorderRequests, 'requestId', saved),
      'Reorder request converted to Purchase Order');
  };

  // Quotations
  const addQuotation = (quotation: Partial<Quotation>) => {
    run(() => api.quotations.create(quotation), saved => upsert(setQuotations, 'quotationId', saved), 'Quotation added successfully');
  };
  const updateQuotation = (quotationId: number, updates: Partial<Quotation>) => {
    const current = quotations.find(q => q.quotationId === quotationId);
    const status = updates.status;
    const workflow =
      status && current && status !== current.status
        ? status === 'accepted' ? api.quotations.accept
        : status === 'rejected' ? api.quotations.reject
        : null
        : null;
    const { status: _status, ...fields } = updates;
    run(
      () => (workflow ? workflow(quotationId) : api.quotations.update(quotationId, fields)),
      saved => upsert(setQuotations, 'quotationId', saved),
      'Quotation updated successfully'
    );
  };
  const deleteQuotation = (quotationId: number) => {
    run(() => api.quotations.delete(quotationId), () => drop(setQuotations, 'quotationId', quotationId), 'Quotation deleted successfully');
  };
  const acceptQuotation = (quotationId: number) => {
    run(() => api.quotations.accept(quotationId), saved => upsert(setQuotations, 'quotationId', saved), 'Quotation accepted');
  };
  const rejectQuotation = (quotationId: number) => {
    run(() => api.quotations.reject(quotationId), saved => upsert(setQuotations, 'quotationId', saved), 'Quotation rejected');
  };

  // Invoices
  const addInvoice = (invoice: Partial<Invoice>) => {
    run(() => api.invoices.create(invoice), saved => upsert(setInvoices, 'invoiceId', saved), 'Invoice created successfully');
  };
  const updateInvoice = (invoiceId: number, updates: Partial<Invoice>) => {
    run(() => api.invoices.update(invoiceId, updates), saved => upsert(setInvoices, 'invoiceId', saved), 'Invoice updated successfully');
  };
  const deleteInvoice = (invoiceId: number) => {
    run(() => api.invoices.delete(invoiceId), () => drop(setInvoices, 'invoiceId', invoiceId), 'Invoice deleted successfully');
  };
  const recordPayment = (invoiceId: number, paymentDate: string, notes?: string) => {
    run(() => api.invoices.pay(invoiceId, paymentDate, notes), saved => upsert(setInvoices, 'invoiceId', saved), 'Payment recorded successfully');
  };

  // Budget (variance is recalculated by the server)
  const updateBudgetSummary = (id: number, updates: Partial<BudgetSummary>) => {
    run(() => api.budgets.update(id, updates), saved => upsert(setBudgetSummaries, 'id', saved), 'Budget updated successfully');
  };

  // Items at/below their reorder level, derived from live inventory (same rule as the server).
  const lowStockProducts: LowStockProduct[] = inventoryItems
    .filter(i => i.status === 'low-stock' || i.status === 'out-of-stock')
    .map(i => ({
      productId: i.productId,
      productName: i.itemName,
      currentStock: i.currentStock,
      threshold: i.reorderLevel ?? Math.ceil(i.maxCapacity * 0.2),
      recommendedOrderQty: i.recommendedOrderQty ?? Math.max(i.maxCapacity - i.currentStock, 0),
    }));

  const value: DataContextType = {
    dataLoading,
    refreshData,
    purchaseOrders,
    addPurchaseOrder,
    updatePurchaseOrder,
    deletePurchaseOrder,
    approvePurchaseOrder,
    rejectPurchaseOrder,
    suppliers,
    addSupplier,
    updateSupplier,
    deleteSupplier,
    categories,
    products,
    addProduct,
    updateProduct,
    deleteProduct,
    inventoryItems,
    lowStockProducts,
    addInventoryItem,
    updateInventoryItem,
    deleteInventoryItem,
    reorderRequests,
    addReorderRequest,
    updateReorderRequest,
    deleteReorderRequest,
    approveReorderRequest,
    rejectReorderRequest,
    convertReorderToPO,
    quotations,
    addQuotation,
    updateQuotation,
    deleteQuotation,
    acceptQuotation,
    rejectQuotation,
    invoices,
    addInvoice,
    updateInvoice,
    deleteInvoice,
    recordPayment,
    budgetSummaries,
    updateBudgetSummary,
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
}
