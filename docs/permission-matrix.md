# Permission Matrix

This document describes the frontend permission state as it exists today. Frontend checks are UX gates only; backend authorization remains the security boundary.

The project documentation refers to 19 permission names. `frontend/src/lib/roleContext.tsx` currently defines and consumes an additional `canViewSettings` flag, which is not included in the 19-row tables below. Today it is `no` for every role except `IT_ADMIN`, where it is `yes`.

## Current Frontend Matrix

| Permission | PURCHASE_MANAGER | ACCOUNT_MANAGER | INVENTORY_OFFICER | VENDOR | IT_ADMIN |
| --- | --- | --- | --- | --- | --- |
| canViewDashboard | yes | yes | yes | yes | yes |
| canViewPurchaseOrders | yes | yes | yes | yes | no |
| canCreatePurchaseOrders | yes | no | yes | no | no |
| canApprovePurchaseOrders | yes | no | no | no | no |
| canViewSuppliers | yes | yes | yes | no | no |
| canManageSuppliers | yes | no | no | no | no |
| canViewInventory | no | no | yes | no | no |
| canManageInventory | no | no | yes | no | no |
| canViewReorders | yes | no | yes | no | no |
| canCreateReorders | no | no | yes | no | no |
| canViewQuotations | yes | no | no | yes | no |
| canManageQuotations | yes | no | no | yes | no |
| canViewInvoices | no | yes | no | yes | no |
| canManageInvoices | no | yes | no | no | no |
| canApprovePayments | no | yes | no | no | no |
| canViewBudgets | yes | yes | no | no | no |
| canManageBudgets | no | yes | no | no | no |
| canManageUsers | no | no | no | no | yes |
| canAccessAuditLogs | no | no | no | no | yes |

## Recommended Least-Privilege Matrix

| Permission | PURCHASE_MANAGER | ACCOUNT_MANAGER | INVENTORY_OFFICER | VENDOR | IT_ADMIN |
| --- | --- | --- | --- | --- | --- |
| canViewDashboard | yes | yes | yes | yes | no |
| canViewPurchaseOrders | yes | yes | yes | yes | no |
| canCreatePurchaseOrders | yes | no | no | no | no |
| canApprovePurchaseOrders | yes | no | no | no | no |
| canViewSuppliers | yes | no | yes | no | no |
| canManageSuppliers | yes | no | no | no | no |
| canViewInventory | no | no | yes | no | no |
| canManageInventory | no | no | yes | no | no |
| canViewReorders | yes | no | yes | no | no |
| canCreateReorders | no | no | yes | no | no |
| canViewQuotations | yes | no | no | yes | no |
| canManageQuotations | yes | no | no | yes | no |
| canViewInvoices | no | yes | no | yes | no |
| canManageInvoices | no | yes | no | no | no |
| canApprovePayments | no | yes | no | no | no |
| canViewBudgets | yes | yes | no | no | no |
| canManageBudgets | no | yes | no | no | no |
| canManageUsers | no | no | no | no | yes |
| canAccessAuditLogs | no | no | no | no | yes |

### Reasons for Differences

- `canViewDashboard` / `IT_ADMIN`: IT administration should not expose business operations by default.
- `canViewPurchaseOrders` / `IT_ADMIN`: IT administration does not require business transaction visibility.
- `canCreatePurchaseOrders` / `INVENTORY_OFFICER`: inventory staff should request replenishment through reorders; procurement owns PO creation.
- `canViewSuppliers` / `ACCOUNT_MANAGER`: finance users do not need supplier-master browsing for their invoice and budget duties.
- `canViewSuppliers` / `INVENTORY_OFFICER`: inventory staff need supplier visibility to coordinate replenishment.
- `canViewReorders` / `PURCHASE_MANAGER`: procurement oversight requires visibility into replenishment requests.

## UI Actions Without Matching Permissions

- Receive goods and mark deliveries received.
- Cancel a purchase order.
- Edit a purchase order; the current edit control is disabled, but no permission represents the action.
- Duplicate a purchase order.
- Reject a purchase order; there is no separate reject permission.
- Record a payment; it is incorrectly coupled to `canApprovePayments` rather than a recording permission.
- View or export purchase-order CSV data; export has no permission.
- View or export budget reports; reporting and export have no dedicated permission.
- Manage product categories and products through the API surface; no corresponding frontend permission exists.
- Manage organization/company settings other than the user-management gate; no granular permissions exist.

## Rule Checks

| Rule | Current frontend result | Finding |
| --- | --- | --- |
| The person who creates a PO cannot approve it. | Breaks | `PURCHASE_MANAGER` has both `canCreatePurchaseOrders` and `canApprovePurchaseOrders`, and `PurchaseOrderDetail` shows approval controls for any pending PO without comparing the creator with the current user. |
| The person who records a payment cannot approve it. | Breaks | `App.tsx` uses `canApprovePayments` to open `RecordPaymentForm`; there is no separate record-payment permission or actor separation. |
| Vendors only see their own POs, quotations, and invoices. | Breaks | The PO, quotation, and invoice views use shared mock collections without filtering by the current vendor or supplier identity. |
| IT_ADMIN manages users and audit logs but has no business-approval powers. | Holds in the role map | IT_ADMIN has `canManageUsers` and `canAccessAuditLogs`, while PO and payment approval flags are `no`. The extra `canViewSettings` flag is `yes` for IT_ADMIN. |
| Nobody can see another organization's data. | Breaks in the frontend | The frontend uses shared mock data and has no organization scope on reads; it cannot enforce organization isolation. Backend organization scoping must enforce this rule. |
