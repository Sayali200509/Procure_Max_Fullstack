// Mirrors frontend/src/lib/roleContext.tsx so UI and API agree on who can do what.
const ALL_FALSE = {
  canViewDashboard: false, canViewPurchaseOrders: false, canCreatePurchaseOrders: false,
  canApprovePurchaseOrders: false, canViewSuppliers: false, canManageSuppliers: false,
  canViewInventory: false, canManageInventory: false, canViewReorders: false,
  canCreateReorders: false, canViewQuotations: false, canManageQuotations: false,
  canViewInvoices: false, canManageInvoices: false, canApprovePayments: false,
  canViewBudgets: false, canManageBudgets: false, canViewSettings: false,
  canManageUsers: false, canAccessAuditLogs: false,
};
const grant = (...names) => ({ ...ALL_FALSE, ...Object.fromEntries(names.map((n) => [n, true])) });

const ROLE_PERMISSIONS = {
  'account-manager': grant('canViewDashboard', 'canViewPurchaseOrders', 'canViewSuppliers',
    'canViewInvoices', 'canManageInvoices', 'canApprovePayments', 'canViewBudgets', 'canManageBudgets'),
  'inventory-officer': grant('canViewDashboard', 'canViewPurchaseOrders', 'canCreatePurchaseOrders',
    'canViewSuppliers', 'canViewInventory', 'canManageInventory', 'canViewReorders', 'canCreateReorders'),
  vendor: grant('canViewDashboard', 'canViewPurchaseOrders', 'canViewQuotations',
    'canManageQuotations', 'canViewInvoices'),
  'purchase-manager': grant('canViewDashboard', 'canViewPurchaseOrders', 'canCreatePurchaseOrders',
    'canApprovePurchaseOrders', 'canViewSuppliers', 'canManageSuppliers', 'canViewReorders',
    'canViewQuotations', 'canManageQuotations', 'canViewBudgets'),
  'it-admin': grant('canViewDashboard', 'canViewSettings', 'canManageUsers', 'canAccessAuditLogs'),
};

const ROLES = Object.keys(ROLE_PERMISSIONS);
module.exports = { ROLE_PERMISSIONS, ROLES };
