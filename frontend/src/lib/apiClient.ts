/**
 * API Client for ProcureMax Mini Project
 * Connects React UI to Node.js/Express API → MySQL Database
 */

const API_BASE_URL = (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_URL) 
  ? import.meta.env.VITE_API_URL 
  : 'http://localhost:8080/api';

// Helper function to handle API responses
async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Network error' }));
    throw new Error(error.message || `HTTP ${response.status}: ${response.statusText}`);
  }
  return response.json();
}

// ==================== CATEGORIES API ====================

export interface Category {
  categoryId: number;
  categoryName: string;
  description: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export const categoriesApi = {
  getAll: async (): Promise<Category[]> => {
    const response = await fetch(`${API_BASE_URL}/categories`);
    return handleResponse<Category[]>(response);
  },

  getById: async (id: number): Promise<Category> => {
    const response = await fetch(`${API_BASE_URL}/categories/${id}`);
    return handleResponse<Category>(response);
  },

  create: async (data: { categoryName: string; description?: string }): Promise<Category> => {
    const response = await fetch(`${API_BASE_URL}/categories`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handleResponse<Category>(response);
  },

  update: async (id: number, data: Partial<Category>): Promise<{ message: string }> => {
    const response = await fetch(`${API_BASE_URL}/categories/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handleResponse<{ message: string }>(response);
  },

  delete: async (id: number): Promise<{ message: string }> => {
    const response = await fetch(`${API_BASE_URL}/categories/${id}`, {
      method: 'DELETE',
    });
    return handleResponse<{ message: string }>(response);
  },
};

// ==================== SUPPLIERS API ====================

export interface Supplier {
  supplierId: number;
  supplierName: string;
  contactEmail: string;
  phone: string;
  address: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export const suppliersApi = {
  getAll: async (): Promise<Supplier[]> => {
    const response = await fetch(`${API_BASE_URL}/suppliers`);
    return handleResponse<Supplier[]>(response);
  },

  getById: async (id: number): Promise<Supplier> => {
    const response = await fetch(`${API_BASE_URL}/suppliers/${id}`);
    return handleResponse<Supplier>(response);
  },

  create: async (data: {
    supplierName: string;
    contactEmail: string;
    phone?: string;
    address?: string;
  }): Promise<Supplier> => {
    const response = await fetch(`${API_BASE_URL}/suppliers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handleResponse<Supplier>(response);
  },

  update: async (id: number, data: Partial<Supplier>): Promise<{ message: string }> => {
    const response = await fetch(`${API_BASE_URL}/suppliers/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handleResponse<{ message: string }>(response);
  },

  delete: async (id: number): Promise<{ message: string }> => {
    const response = await fetch(`${API_BASE_URL}/suppliers/${id}`, {
      method: 'DELETE',
    });
    return handleResponse<{ message: string }>(response);
  },
};

// ==================== PRODUCTS API ====================

export interface Product {
  productId: number;
  productName: string;
  categoryId: number;
  supplierId: number;
  description: string;
  unitPrice: number;
  stockQuantity: number;
  reorderLevel: number;
  isActive: boolean;
  categoryName?: string;
  supplierName?: string;
  createdAt?: string;
  updatedAt?: string;
}

export const productsApi = {
  getAll: async (): Promise<Product[]> => {
    const response = await fetch(`${API_BASE_URL}/products`);
    return handleResponse<Product[]>(response);
  },

  getById: async (id: number): Promise<Product> => {
    const response = await fetch(`${API_BASE_URL}/products/${id}`);
    return handleResponse<Product>(response);
  },

  getLowStock: async (): Promise<Product[]> => {
    const response = await fetch(`${API_BASE_URL}/products/low-stock/alerts`);
    return handleResponse<Product[]>(response);
  },

  create: async (data: {
    productName: string;
    categoryId: number;
    supplierId: number;
    description?: string;
    unitPrice: number;
    stockQuantity: number;
    reorderLevel: number;
  }): Promise<Product> => {
    const response = await fetch(`${API_BASE_URL}/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handleResponse<Product>(response);
  },

  update: async (id: number, data: Partial<Product>): Promise<{ message: string }> => {
    const response = await fetch(`${API_BASE_URL}/products/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handleResponse<{ message: string }>(response);
  },

  delete: async (id: number): Promise<{ message: string }> => {
    const response = await fetch(`${API_BASE_URL}/products/${id}`, {
      method: 'DELETE',
    });
    return handleResponse<{ message: string }>(response);
  },
};

// ==================== PURCHASE ORDERS API ====================

export interface PurchaseOrderItem {
  itemId?: number;
  orderId?: number;
  productId: number;
  productName?: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface PurchaseOrder {
  orderId: number;
  supplierId: number;
  supplierName?: string;
  orderDate: string;
  expectedDeliveryDate: string;
  totalAmount: number;
  status: string;
  items?: PurchaseOrderItem[];
  createdAt?: string;
  updatedAt?: string;
}

export const purchaseOrdersApi = {
  getAll: async (): Promise<PurchaseOrder[]> => {
    const response = await fetch(`${API_BASE_URL}/purchase-orders`);
    return handleResponse<PurchaseOrder[]>(response);
  },

  getById: async (id: number): Promise<PurchaseOrder> => {
    const response = await fetch(`${API_BASE_URL}/purchase-orders/${id}`);
    return handleResponse<PurchaseOrder>(response);
  },

  create: async (data: {
    supplierId: number;
    orderDate: string;
    expectedDeliveryDate: string;
    status?: string;
    items: Array<{
      productId: number;
      quantity: number;
      unitPrice: number;
    }>;
  }): Promise<{ orderId: number; totalAmount: number; message: string }> => {
    const response = await fetch(`${API_BASE_URL}/purchase-orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return handleResponse<{ orderId: number; totalAmount: number; message: string }>(response);
  },

  updateStatus: async (id: number, status: string): Promise<{ message: string }> => {
    const response = await fetch(`${API_BASE_URL}/purchase-orders/${id}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    return handleResponse<{ message: string }>(response);
  },
};

// ==================== DASHBOARD API ====================

export interface DashboardStats {
  totalPurchaseOrders: number;
  pendingOrders: number;
  totalSuppliers: number;
  lowStockItems: number;
  monthlySpend: number;
}

export const dashboardApi = {
  getStats: async (): Promise<DashboardStats> => {
    const response = await fetch(`${API_BASE_URL}/dashboard/stats`);
    return handleResponse<DashboardStats>(response);
  },
};

// ==================== HEALTH CHECK ====================

export const healthApi = {
  check: async (): Promise<{ status: string; database: string; timestamp: string }> => {
    const response = await fetch(`${API_BASE_URL}/health`);
    return handleResponse<{ status: string; database: string; timestamp: string }>(response);
  },
};

// Export all APIs
export const api = {
  categories: categoriesApi,
  suppliers: suppliersApi,
  products: productsApi,
  purchaseOrders: purchaseOrdersApi,
  dashboard: dashboardApi,
  health: healthApi,
};

export default api;
