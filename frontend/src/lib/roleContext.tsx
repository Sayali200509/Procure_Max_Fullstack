import { createContext, useContext, useState, ReactNode } from 'react';

export type UserRole = 
  | 'account-manager'
  | 'inventory-officer'
  | 'vendor'
  | 'purchase-manager'
  | 'it-admin';

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  department?: string;
}

export interface RolePermissions {
  canViewDashboard: boolean;
  canViewPurchaseOrders: boolean;
  canCreatePurchaseOrders: boolean;
  canApprovePurchaseOrders: boolean;
  canViewSuppliers: boolean;
  canManageSuppliers: boolean;
  canViewInventory: boolean;
  canManageInventory: boolean;
  canViewReorders: boolean;
  canCreateReorders: boolean;
  canViewQuotations: boolean;
  canManageQuotations: boolean;
  canViewInvoices: boolean;
  canManageInvoices: boolean;
  canApprovePayments: boolean;
  canViewBudgets: boolean;
  canManageBudgets: boolean;
  canViewSettings: boolean;
  canManageUsers: boolean;
  canAccessAuditLogs: boolean;
}

interface RoleContextType {
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
  permissions: RolePermissions;
  hasPermission: (permission: keyof RolePermissions) => boolean;
}

const RoleContext = createContext<RoleContextType | undefined>(undefined);

const rolePermissionsMap: Record<UserRole, RolePermissions> = {
  'account-manager': {
    canViewDashboard: true,
    canViewPurchaseOrders: true, // Read-only
    canCreatePurchaseOrders: false,
    canApprovePurchaseOrders: false,
    canViewSuppliers: true, // Read-only
    canManageSuppliers: false,
    canViewInventory: false,
    canManageInventory: false,
    canViewReorders: false,
    canCreateReorders: false,
    canViewQuotations: false,
    canManageQuotations: false,
    canViewInvoices: true,
    canManageInvoices: true,
    canApprovePayments: true,
    canViewBudgets: true,
    canManageBudgets: true,
    canViewSettings: false,
    canManageUsers: false,
    canAccessAuditLogs: false,
  },
  'inventory-officer': {
    canViewDashboard: true,
    canViewPurchaseOrders: true,
    canCreatePurchaseOrders: true,
    canApprovePurchaseOrders: false,
    canViewSuppliers: true, // View preferred vendors
    canManageSuppliers: false,
    canViewInventory: true,
    canManageInventory: true,
    canViewReorders: true,
    canCreateReorders: true,
    canViewQuotations: false,
    canManageQuotations: false,
    canViewInvoices: false,
    canManageInvoices: false,
    canApprovePayments: false,
    canViewBudgets: false,
    canManageBudgets: false,
    canViewSettings: false,
    canManageUsers: false,
    canAccessAuditLogs: false,
  },
  'vendor': {
    canViewDashboard: true,
    canViewPurchaseOrders: true, // Only assigned POs
    canCreatePurchaseOrders: false,
    canApprovePurchaseOrders: false,
    canViewSuppliers: false,
    canManageSuppliers: false,
    canViewInventory: false,
    canManageInventory: false,
    canViewReorders: false,
    canCreateReorders: false,
    canViewQuotations: true,
    canManageQuotations: true,
    canViewInvoices: true, // Status view only
    canManageInvoices: false,
    canApprovePayments: false,
    canViewBudgets: false,
    canManageBudgets: false,
    canViewSettings: false,
    canManageUsers: false,
    canAccessAuditLogs: false,
  },
  'purchase-manager': {
    canViewDashboard: true,
    canViewPurchaseOrders: true,
    canCreatePurchaseOrders: true,
    canApprovePurchaseOrders: true,
    canViewSuppliers: true,
    canManageSuppliers: true,
    canViewInventory: false,
    canManageInventory: false,
    canViewReorders: true,
    canCreateReorders: false,
    canViewQuotations: true,
    canManageQuotations: true,
    canViewInvoices: false,
    canManageInvoices: false,
    canApprovePayments: false,
    canViewBudgets: true, // Read-only
    canManageBudgets: false,
    canViewSettings: false,
    canManageUsers: false,
    canAccessAuditLogs: false,
  },
  'it-admin': {
    canViewDashboard: true,
    canViewPurchaseOrders: false,
    canCreatePurchaseOrders: false,
    canApprovePurchaseOrders: false,
    canViewSuppliers: false,
    canManageSuppliers: false,
    canViewInventory: false,
    canManageInventory: false,
    canViewReorders: false,
    canCreateReorders: false,
    canViewQuotations: false,
    canManageQuotations: false,
    canViewInvoices: false,
    canManageInvoices: false,
    canApprovePayments: false,
    canViewBudgets: false,
    canManageBudgets: false,
    canViewSettings: true,
    canManageUsers: true,
    canAccessAuditLogs: true,
  },
};

export function RoleProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  const permissions = currentUser 
    ? rolePermissionsMap[currentUser.role]
    : rolePermissionsMap['vendor']; // Default to most restricted

  const hasPermission = (permission: keyof RolePermissions): boolean => {
    return permissions[permission];
  };

  return (
    <RoleContext.Provider value={{ currentUser, setCurrentUser, permissions, hasPermission }}>
      {children}
    </RoleContext.Provider>
  );
}

export function useRole() {
  const context = useContext(RoleContext);
  if (context === undefined) {
    throw new Error('useRole must be used within a RoleProvider');
  }
  return context;
}

export const roleLabels: Record<UserRole, string> = {
  'account-manager': 'Account Manager',
  'inventory-officer': 'Inventory Officer',
  'vendor': 'Vendor/Supplier',
  'purchase-manager': 'Purchase Manager',
  'it-admin': 'IT Administrator',
};

export const roleDescriptions: Record<UserRole, string> = {
  'account-manager': 'Manage invoices, payments, budgets, and financial reports',
  'inventory-officer': 'Update stock, monitor alerts, create reorders, receive goods',
  'vendor': 'View assigned POs, submit quotations, track invoice status',
  'purchase-manager': 'Oversee procurement, approve POs and quotations, manage suppliers',
  'it-admin': 'Manage users, roles, system settings, and audit logs',
};

export const roleColors: Record<UserRole, string> = {
  'account-manager': 'bg-blue-500',
  'inventory-officer': 'bg-green-500',
  'vendor': 'bg-purple-500',
  'purchase-manager': 'bg-orange-500',
  'it-admin': 'bg-red-500',
};
