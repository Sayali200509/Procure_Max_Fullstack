import React, { createContext, useContext, useState, ReactNode } from 'react';
import {
  PurchaseOrder,
  Supplier,
  Product,
  InventoryItem,
  ReorderRequest,
  Quotation,
  Invoice,
  BudgetSummary,
  mockPurchaseOrders,
  mockSuppliers,
  mockProducts,
  mockInventoryItems,
  mockReorderRequests,
  mockQuotations,
  mockInvoices,
  mockBudgetSummary,
} from './mockData';
import { toast } from 'sonner@2.0.3';

interface DataContextType {
  // Purchase Orders
  purchaseOrders: PurchaseOrder[];
  addPurchaseOrder: (order: PurchaseOrder) => void;
  updatePurchaseOrder: (orderId: number, updates: Partial<PurchaseOrder>) => void;
  deletePurchaseOrder: (orderId: number) => void;
  approvePurchaseOrder: (orderId: number, approverName: string, notes?: string) => void;
  rejectPurchaseOrder: (orderId: number, reason: string, approverName: string) => void;
  
  // Suppliers
  suppliers: Supplier[];
  addSupplier: (supplier: Supplier) => void;
  updateSupplier: (supplierId: number, updates: Partial<Supplier>) => void;
  deleteSupplier: (supplierId: number) => void;
  
  // Products
  products: Product[];
  addProduct: (product: Product) => void;
  updateProduct: (productId: number, updates: Partial<Product>) => void;
  deleteProduct: (productId: number) => void;
  
  // Inventory
  inventoryItems: InventoryItem[];
  addInventoryItem: (item: InventoryItem) => void;
  updateInventoryItem: (inventoryId: number, updates: Partial<InventoryItem>) => void;
  deleteInventoryItem: (inventoryId: number) => void;
  
  // Reorder Requests
  reorderRequests: ReorderRequest[];
  addReorderRequest: (request: ReorderRequest) => void;
  updateReorderRequest: (requestId: number, updates: Partial<ReorderRequest>) => void;
  deleteReorderRequest: (requestId: number) => void;
  approveReorderRequest: (requestId: number) => void;
  rejectReorderRequest: (requestId: number) => void;
  convertReorderToPO: (requestId: number) => void;
  
  // Quotations
  quotations: Quotation[];
  addQuotation: (quotation: Quotation) => void;
  updateQuotation: (quotationId: number, updates: Partial<Quotation>) => void;
  deleteQuotation: (quotationId: number) => void;
  acceptQuotation: (quotationId: number) => void;
  rejectQuotation: (quotationId: number) => void;
  
  // Invoices
  invoices: Invoice[];
  addInvoice: (invoice: Invoice) => void;
  updateInvoice: (invoiceId: number, updates: Partial<Invoice>) => void;
  deleteInvoice: (invoiceId: number) => void;
  recordPayment: (invoiceId: number, paymentDate: string, notes?: string) => void;
  
  // Budget
  budgetSummaries: BudgetSummary[];
  updateBudgetSummary: (id: number, updates: Partial<BudgetSummary>) => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export function DataProvider({ children }: { children: ReactNode }) {
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>(mockPurchaseOrders);
  const [suppliers, setSuppliers] = useState<Supplier[]>(mockSuppliers);
  const [products, setProducts] = useState<Product[]>(mockProducts);
  const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>(mockInventoryItems);
  const [reorderRequests, setReorderRequests] = useState<ReorderRequest[]>(mockReorderRequests);
  const [quotations, setQuotations] = useState<Quotation[]>(mockQuotations);
  const [invoices, setInvoices] = useState<Invoice[]>(mockInvoices);
  const [budgetSummaries, setBudgetSummaries] = useState<BudgetSummary[]>(mockBudgetSummary);

  // Purchase Orders
  const addPurchaseOrder = (order: PurchaseOrder) => {
    setPurchaseOrders(prev => [...prev, order]);
    toast.success('Purchase Order created successfully');
  };

  const updatePurchaseOrder = (orderId: number, updates: Partial<PurchaseOrder>) => {
    setPurchaseOrders(prev =>
      prev.map(po => (po.orderId === orderId ? { ...po, ...updates } : po))
    );
    toast.success('Purchase Order updated successfully');
  };

  const deletePurchaseOrder = (orderId: number) => {
    setPurchaseOrders(prev => prev.filter(po => po.orderId !== orderId));
    toast.success('Purchase Order deleted successfully');
  };

  const approvePurchaseOrder = (orderId: number, approverName: string, notes?: string) => {
    setPurchaseOrders(prev =>
      prev.map(po => {
        if (po.orderId === orderId) {
          const updatedApprovals = po.pendingApprovals.map(approval => ({
            ...approval,
            status: 'approved' as const,
            actionDate: new Date().toISOString(),
            notes: notes || 'Approved',
          }));
          
          return {
            ...po,
            status: 'approved' as const,
            approvedBy: approverName,
            pendingApprovals: updatedApprovals,
          };
        }
        return po;
      })
    );
    toast.success('Purchase Order approved successfully');
  };

  const rejectPurchaseOrder = (orderId: number, reason: string, approverName: string) => {
    setPurchaseOrders(prev =>
      prev.map(po => {
        if (po.orderId === orderId) {
          const updatedApprovals = po.pendingApprovals.map(approval => ({
            ...approval,
            status: 'rejected' as const,
            actionDate: new Date().toISOString(),
            notes: reason,
          }));
          
          return {
            ...po,
            status: 'rejected' as const,
            rejectionReason: reason,
            pendingApprovals: updatedApprovals,
          };
        }
        return po;
      })
    );
    toast.success('Purchase Order rejected');
  };

  // Suppliers
  const addSupplier = (supplier: Supplier) => {
    setSuppliers(prev => [...prev, supplier]);
    toast.success('Supplier added successfully');
  };

  const updateSupplier = (supplierId: number, updates: Partial<Supplier>) => {
    setSuppliers(prev =>
      prev.map(s => (s.supplierId === supplierId ? { ...s, ...updates } : s))
    );
    toast.success('Supplier updated successfully');
  };

  const deleteSupplier = (supplierId: number) => {
    setSuppliers(prev => prev.filter(s => s.supplierId !== supplierId));
    toast.success('Supplier deleted successfully');
  };

  // Products
  const addProduct = (product: Product) => {
    setProducts(prev => [...prev, product]);
    toast.success('Product added successfully');
  };

  const updateProduct = (productId: number, updates: Partial<Product>) => {
    setProducts(prev =>
      prev.map(p => (p.productId === productId ? { ...p, ...updates } : p))
    );
    toast.success('Product updated successfully');
  };

  const deleteProduct = (productId: number) => {
    setProducts(prev => prev.filter(p => p.productId !== productId));
    toast.success('Product deleted successfully');
  };

  // Inventory
  const addInventoryItem = (item: InventoryItem) => {
    setInventoryItems(prev => [...prev, item]);
    toast.success('Inventory item added successfully');
  };

  const updateInventoryItem = (inventoryId: number, updates: Partial<InventoryItem>) => {
    setInventoryItems(prev =>
      prev.map(item => {
        if (item.inventoryId === inventoryId) {
          const updated = { ...item, ...updates };
          // Auto-calculate status based on stock
          const stockPercentage = (updated.currentStock / updated.maxCapacity) * 100;
          if (updated.currentStock === 0) {
            updated.status = 'out-of-stock';
            updated.alertTriggered = true;
          } else if (stockPercentage < 20) {
            updated.status = 'low-stock';
            updated.alertTriggered = true;
          } else if (stockPercentage > 90) {
            updated.status = 'overstocked';
          } else {
            updated.status = 'in-stock';
            updated.alertTriggered = false;
          }
          return updated;
        }
        return item;
      })
    );
    toast.success('Inventory updated successfully');
  };

  const deleteInventoryItem = (inventoryId: number) => {
    setInventoryItems(prev => prev.filter(item => item.inventoryId !== inventoryId));
    toast.success('Inventory item deleted successfully');
  };

  // Reorder Requests
  const addReorderRequest = (request: ReorderRequest) => {
    setReorderRequests(prev => [...prev, request]);
    toast.success('Reorder request created successfully');
  };

  const updateReorderRequest = (requestId: number, updates: Partial<ReorderRequest>) => {
    setReorderRequests(prev =>
      prev.map(req => (req.requestId === requestId ? { ...req, ...updates } : req))
    );
    toast.success('Reorder request updated successfully');
  };

  const deleteReorderRequest = (requestId: number) => {
    setReorderRequests(prev => prev.filter(req => req.requestId !== requestId));
    toast.success('Reorder request deleted successfully');
  };

  const approveReorderRequest = (requestId: number) => {
    setReorderRequests(prev =>
      prev.map(req =>
        req.requestId === requestId ? { ...req, status: 'approved' as const } : req
      )
    );
    toast.success('Reorder request approved');
  };

  const rejectReorderRequest = (requestId: number) => {
    setReorderRequests(prev =>
      prev.map(req =>
        req.requestId === requestId ? { ...req, status: 'rejected' as const } : req
      )
    );
    toast.success('Reorder request rejected');
  };

  const convertReorderToPO = (requestId: number) => {
    const request = reorderRequests.find(req => req.requestId === requestId);
    if (request) {
      setReorderRequests(prev =>
        prev.map(req =>
          req.requestId === requestId ? { ...req, status: 'converted' as const } : req
        )
      );
      toast.success('Reorder request converted to Purchase Order');
    }
  };

  // Quotations
  const addQuotation = (quotation: Quotation) => {
    setQuotations(prev => [...prev, quotation]);
    toast.success('Quotation added successfully');
  };

  const updateQuotation = (quotationId: number, updates: Partial<Quotation>) => {
    setQuotations(prev =>
      prev.map(q => (q.quotationId === quotationId ? { ...q, ...updates } : q))
    );
    toast.success('Quotation updated successfully');
  };

  const deleteQuotation = (quotationId: number) => {
    setQuotations(prev => prev.filter(q => q.quotationId !== quotationId));
    toast.success('Quotation deleted successfully');
  };

  const acceptQuotation = (quotationId: number) => {
    setQuotations(prev =>
      prev.map(q =>
        q.quotationId === quotationId ? { ...q, status: 'accepted' as const } : q
      )
    );
    toast.success('Quotation accepted');
  };

  const rejectQuotation = (quotationId: number) => {
    setQuotations(prev =>
      prev.map(q =>
        q.quotationId === quotationId ? { ...q, status: 'rejected' as const } : q
      )
    );
    toast.success('Quotation rejected');
  };

  // Invoices
  const addInvoice = (invoice: Invoice) => {
    setInvoices(prev => [...prev, invoice]);
    toast.success('Invoice created successfully');
  };

  const updateInvoice = (invoiceId: number, updates: Partial<Invoice>) => {
    setInvoices(prev =>
      prev.map(inv => (inv.invoiceId === invoiceId ? { ...inv, ...updates } : inv))
    );
    toast.success('Invoice updated successfully');
  };

  const deleteInvoice = (invoiceId: number) => {
    setInvoices(prev => prev.filter(inv => inv.invoiceId !== invoiceId));
    toast.success('Invoice deleted successfully');
  };

  const recordPayment = (invoiceId: number, paymentDate: string, notes?: string) => {
    setInvoices(prev =>
      prev.map(inv =>
        inv.invoiceId === invoiceId
          ? {
              ...inv,
              status: 'paid' as const,
              paymentDate,
              notes: notes || inv.notes,
            }
          : inv
      )
    );
    toast.success('Payment recorded successfully');
  };

  // Budget
  const updateBudgetSummary = (id: number, updates: Partial<BudgetSummary>) => {
    setBudgetSummaries(prev =>
      prev.map(budget => {
        if (budget.id === id) {
          const updated = { ...budget, ...updates };
          // Auto-calculate variance
          updated.variance = updated.allocatedBudget - updated.committedSpend;
          return updated;
        }
        return budget;
      })
    );
    toast.success('Budget updated successfully');
  };

  const value: DataContextType = {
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
    products,
    addProduct,
    updateProduct,
    deleteProduct,
    inventoryItems,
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
