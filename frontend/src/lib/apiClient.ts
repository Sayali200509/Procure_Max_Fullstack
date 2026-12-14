/**
 * API client for the ProcureMax backend (Express + SQLite).
 * Base URL comes from VITE_API_URL (see frontend/.env.example); defaults to http://localhost:8080/api.
 * The JWT is kept in sessionStorage so a page refresh keeps you signed in for the browser session.
 */
import type {
  Supplier, Product, Category, PurchaseOrder, InventoryItem, ReorderRequest,
  Quotation, Invoice, BudgetSummary, LowStockProduct,
} from './mockData';
import type { User, RolePermissions } from './roleContext';

export const API_BASE_URL: string =
  (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_API_URL) || 'http://localhost:8080/api';

const TOKEN_KEY = 'procuremax_token';
export const tokenStore = {
  get: () => { try { return sessionStorage.getItem(TOKEN_KEY); } catch { return null; } },
  set: (t: string) => { try { sessionStorage.setItem(TOKEN_KEY, t); } catch { /* ignore */ } },
  clear: () => { try { sessionStorage.removeItem(TOKEN_KEY); } catch { /* ignore */ } },
};

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) { super(message); this.status = status; }
}

// Called when the API says our token is no longer valid (expired / user deactivated).
let onUnauthorized: (() => void) | null = null;
export const setUnauthorizedHandler = (fn: (() => void) | null) => { onUnauthorized = fn; };

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const token = tokenStore.get();
  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: {
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(0, 'Cannot reach the server. Is the backend running?');
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    if (res.status === 401 && token && !path.startsWith('/auth/login')) onUnauthorized?.();
    throw new ApiError(res.status, data?.message || `Request failed (${res.status})`);
  }
  return data as T;
}

const get = <T,>(p: string) => request<T>('GET', p);
const post = <T,>(p: string, b?: unknown) => request<T>('POST', p, b ?? {});
const put = <T,>(p: string, b: unknown) => request<T>('PUT', p, b);
const del = <T = { message: string }>(p: string) => request<T>('DELETE', p);

// ---------------- Auth ----------------
export interface LoginResult { token: string; user: User & { supplierId?: number | null }; permissions: RolePermissions }
export const authApi = {
  login: (email: string, password: string) => post<LoginResult>('/auth/login', { email, password }),
  me: () => get<{ user: User; permissions: RolePermissions }>('/auth/me'),
  changePassword: (currentPassword: string, newPassword: string) =>
    post<{ message: string }>('/auth/change-password', { currentPassword, newPassword }),
};

// ---------------- Resources ----------------
export const suppliersApi = {
  getAll: () => get<Supplier[]>('/suppliers'),
  getById: (id: number) => get<Supplier>(`/suppliers/${id}`),
  // Accepts the add-supplier form's field names (contactEmail) and maps them to the API's.
  create: (d: { supplierName: string; contactEmail?: string; email?: string; contactPerson?: string; phone?: string; address?: string }) =>
    post<Supplier>('/suppliers', {
      supplierName: d.supplierName, email: d.email ?? d.contactEmail, contactPerson: d.contactPerson ?? '',
      phone: d.phone ?? '', address: d.address ?? '',
    }),
  update: (id: number, d: Partial<Supplier>) => put<Supplier>(`/suppliers/${id}`, d),
  delete: (id: number) => del(`/suppliers/${id}`),
};
export const categoriesApi = {
  getAll: () => get<Category[]>('/categories'),
  create: (d: Partial<Category>) => post<Category>('/categories', d),
  update: (id: number, d: Partial<Category>) => put<Category>(`/categories/${id}`, d),
  delete: (id: number) => del(`/categories/${id}`),
};
export const productsApi = {
  getAll: () => get<Product[]>('/products'),
  create: (d: Partial<Product>) => post<Product>('/products', d),
  update: (id: number, d: Partial<Product>) => put<Product>(`/products/${id}`, d),
  delete: (id: number) => del(`/products/${id}`),
};
export const purchaseOrdersApi = {
  getAll: () => get<PurchaseOrder[]>('/purchase-orders'),
  getById: (id: number) => get<PurchaseOrder>(`/purchase-orders/${id}`),
  create: (d: unknown) => post<PurchaseOrder>('/purchase-orders', d),
  update: (id: number, d: Partial<PurchaseOrder>) => put<PurchaseOrder>(`/purchase-orders/${id}`, d),
  approve: (id: number, notes?: string) => post<PurchaseOrder>(`/purchase-orders/${id}/approve`, { notes }),
  reject: (id: number, reason: string) => post<PurchaseOrder>(`/purchase-orders/${id}/reject`, { reason }),
  delete: (id: number) => del(`/purchase-orders/${id}`),
};
export const inventoryApi = {
  getAll: () => get<InventoryItem[]>('/inventory'),
  getLowStock: () => get<LowStockProduct[]>('/inventory/low-stock'),
  create: (d: Partial<InventoryItem>) => post<InventoryItem>('/inventory', d),
  update: (id: number, d: Partial<InventoryItem>) => put<InventoryItem>(`/inventory/${id}`, d),
  delete: (id: number) => del(`/inventory/${id}`),
};
export const reorderApi = {
  getAll: () => get<ReorderRequest[]>('/reorder-requests'),
  create: (d: Partial<ReorderRequest>) => post<ReorderRequest>('/reorder-requests', d),
  update: (id: number, d: Partial<ReorderRequest>) => put<ReorderRequest>(`/reorder-requests/${id}`, d),
  approve: (id: number) => post<ReorderRequest>(`/reorder-requests/${id}/approve`),
  reject: (id: number) => post<ReorderRequest>(`/reorder-requests/${id}/reject`),
  convert: (id: number) => post<ReorderRequest>(`/reorder-requests/${id}/convert`),
  delete: (id: number) => del(`/reorder-requests/${id}`),
};
export const quotationsApi = {
  getAll: () => get<Quotation[]>('/quotations'),
  create: (d: Partial<Quotation>) => post<Quotation>('/quotations', d),
  update: (id: number, d: Partial<Quotation>) => put<Quotation>(`/quotations/${id}`, d),
  accept: (id: number) => post<Quotation>(`/quotations/${id}/accept`),
  reject: (id: number) => post<Quotation>(`/quotations/${id}/reject`),
  delete: (id: number) => del(`/quotations/${id}`),
};
export const invoicesApi = {
  getAll: () => get<Invoice[]>('/invoices'),
  create: (d: Partial<Invoice>) => post<Invoice>('/invoices', d),
  update: (id: number, d: Partial<Invoice>) => put<Invoice>(`/invoices/${id}`, d),
  pay: (id: number, paymentDate: string, notes?: string) => post<Invoice>(`/invoices/${id}/pay`, { paymentDate, notes }),
  delete: (id: number) => del(`/invoices/${id}`),
};
export const budgetsApi = {
  getAll: () => get<BudgetSummary[]>('/budgets'),
  update: (id: number, d: Partial<BudgetSummary>) => put<BudgetSummary>(`/budgets/${id}`, d),
};

export interface SystemUserDto {
  id: number; name: string; email: string; role: User['role']; department: string;
  active: boolean; lastLogin?: string | null; createdAt: string;
}
export const usersApi = {
  getAll: () => get<SystemUserDto[]>('/users'),
  create: (d: Partial<SystemUserDto> & { password?: string }) => post<SystemUserDto>('/users', d),
  update: (id: number, d: Partial<SystemUserDto> & { password?: string }) => put<SystemUserDto>(`/users/${id}`, d),
  delete: (id: number) => del(`/users/${id}`),
};

export const dashboardApi = { getStats: () => get<Record<string, number>>('/dashboard/stats') };
export const healthApi = { check: () => get<{ status: string; database: string; timestamp: string }>('/health') };

export const api = {
  auth: authApi, suppliers: suppliersApi, categories: categoriesApi, products: productsApi,
  purchaseOrders: purchaseOrdersApi, inventory: inventoryApi, reorders: reorderApi,
  quotations: quotationsApi, invoices: invoicesApi, budgets: budgetsApi, users: usersApi,
  dashboard: dashboardApi, health: healthApi,
};
export default api;
