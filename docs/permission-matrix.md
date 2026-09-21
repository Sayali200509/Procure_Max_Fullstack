# Permission Matrix v2.2

This document defines the backend authorization contract and the frontend permission hints for ProcureMax. Frontend checks are UX gates only; backend authorization remains the security boundary.

## Permission List

The v2.2 permission list contains 38 permissions:

1. `canViewDashboard`
2. `canViewPurchaseOrders`
3. `canCreatePurchaseOrders`
4. `canApprovePurchaseOrders`
5. `canCancelPurchaseOrders`
6. `canRejectPurchaseOrders`
7. `canViewSuppliers`
8. `canManageSuppliers`
9. `canViewInventory`
10. `canManageInventory`
11. `canReceiveGoods`
12. `canViewReorders`
13. `canCreateReorders`
14. `canViewQuotations`
15. `canCreateRFQ`
16. `canAcceptQuotation`
17. `canSubmitQuotation`
18. `canViewInvoices`
19. `canSubmitInvoice`
20. `canManageInvoices`
21. `canRecordPayments`
22. `canApprovePayments`
23. `canViewPayments`
24. `canViewBudgets`
25. `canManageBudgets`
26. `canViewReports`
27. `canExportReports`
28. `canManageCategories`
29. `canManageProducts`
30. `canManageUsers`
31. `canViewSettings`
32. `canAccessAuditLogs`
33. `canViewProducts`
34. `canApproveReorders`
35. `canManagePOApprovalThreshold`
36. `canManagePaymentApprovalThreshold`
37. `canApproveHighValuePurchaseOrders`
38. `canCoApproveHighValuePayments`

## Current v2.2 Matrix

This is the role assignment being carried forward into the v2.2 permission model before the recommended least-privilege adjustments.

| Permission | PURCHASE_MANAGER | ACCOUNT_MANAGER | INVENTORY_OFFICER | VENDOR | IT_ADMIN |
| --- | --- | --- | --- | --- | --- |
| canViewDashboard | yes | yes | yes | yes | yes |
| canViewPurchaseOrders | yes | yes | yes | yes | no |
| canCreatePurchaseOrders | yes | no | yes | no | no |
| canApprovePurchaseOrders | yes | no | no | no | no |
| canCancelPurchaseOrders | no | no | no | no | no |
| canRejectPurchaseOrders | no | no | no | no | no |
| canViewSuppliers | yes | yes | yes | no | no |
| canManageSuppliers | yes | no | no | no | no |
| canViewInventory | no | no | yes | no | no |
| canManageInventory | no | no | yes | no | no |
| canReceiveGoods | no | no | no | no | no |
| canViewReorders | yes | no | yes | no | no |
| canCreateReorders | no | no | yes | no | no |
| canViewQuotations | yes | no | no | yes | no |
| canCreateRFQ | yes | no | no | no | no |
| canAcceptQuotation | yes | no | no | no | no |
| canSubmitQuotation | no | no | no | yes | no |
| canViewInvoices | no | yes | no | yes | no |
| canSubmitInvoice | no | no | no | no | no |
| canManageInvoices | no | yes | no | no | no |
| canRecordPayments | no | yes | no | no | no |
| canApprovePayments | no | yes | no | no | no |
| canViewPayments | yes | yes | no | no | no |
| canViewBudgets | yes | yes | no | no | no |
| canManageBudgets | no | yes | no | no | no |
| canViewReports | no | no | no | no | no |
| canExportReports | no | no | no | no | no |
| canManageCategories | no | no | no | no | no |
| canManageProducts | no | no | no | no | no |
| canManageUsers | no | no | no | no | yes |
| canViewSettings | no | no | no | no | yes |
| canAccessAuditLogs | no | no | no | no | yes |
| canViewProducts | yes | no | yes | no | no |
| canApproveReorders | yes | no | no | no | no |
| canManagePOApprovalThreshold | yes | no | no | no | no |
| canManagePaymentApprovalThreshold | no | yes | no | no | no |
| canApproveHighValuePurchaseOrders | no | yes | no | no | no |
| canCoApproveHighValuePayments | yes | no | no | no | no |

## Recommended Least-Privilege Matrix v2.2

| Permission | PURCHASE_MANAGER | ACCOUNT_MANAGER | INVENTORY_OFFICER | VENDOR | IT_ADMIN |
| --- | --- | --- | --- | --- | --- |
| canViewDashboard | yes | yes | yes | yes | no |
| canViewPurchaseOrders | yes | yes | yes | yes | no |
| canCreatePurchaseOrders | yes | no | no | no | no |
| canApprovePurchaseOrders | yes | no | no | no | no |
| canCancelPurchaseOrders | yes | no | no | no | no |
| canRejectPurchaseOrders | yes | no | no | no | no |
| canViewSuppliers | yes | yes | yes | no | no |
| canManageSuppliers | yes | no | no | no | no |
| canViewInventory | no | no | yes | no | no |
| canManageInventory | no | no | yes | no | no |
| canReceiveGoods | no | no | yes | no | no |
| canViewReorders | yes | no | yes | no | no |
| canCreateReorders | no | no | yes | no | no |
| canViewQuotations | yes | no | no | yes | no |
| canCreateRFQ | yes | no | no | no | no |
| canAcceptQuotation | yes | no | no | no | no |
| canSubmitQuotation | no | no | no | yes | no |
| canViewInvoices | no | yes | no | yes | no |
| canSubmitInvoice | no | no | no | yes | no |
| canManageInvoices | no | yes | no | no | no |
| canRecordPayments | no | yes | no | no | no |
| canApprovePayments | no | yes | no | no | no |
| canViewPayments | yes | yes | no | no | no |
| canViewBudgets | yes | yes | no | no | no |
| canManageBudgets | no | yes | no | no | no |
| canViewReports | yes | yes | yes | no | no |
| canExportReports | yes | yes | no | no | no |
| canManageCategories | no | no | yes | no | no |
| canManageProducts | no | no | yes | no | no |
| canManageUsers | no | no | no | no | yes |
| canViewSettings | no | no | no | no | yes |
| canAccessAuditLogs | no | no | no | no | yes |
| canViewProducts | yes | no | yes | no | no |
| canApproveReorders | yes | no | no | no | no |
| canManagePOApprovalThreshold | yes | no | no | no | no |
| canManagePaymentApprovalThreshold | no | yes | no | no | no |
| canApproveHighValuePurchaseOrders | no | yes | no | no | no |
| canCoApproveHighValuePayments | yes | no | no | no | no |

### Reasons for Differences

Only cells that differ between the current and recommended v2.2 tables are listed:

- `canViewDashboard` / `IT_ADMIN`: IT administration lands in settings and users rather than business operations.
- `canCreatePurchaseOrders` / `INVENTORY_OFFICER`: inventory staff request replenishment through reorders; procurement owns PO creation.
- `canCancelPurchaseOrders` / `PURCHASE_MANAGER`: procurement owns cancellation of purchase orders.
- `canRejectPurchaseOrders` / `PURCHASE_MANAGER`: procurement owns rejection of purchase orders, alongside approval.
- `canReceiveGoods` / `INVENTORY_OFFICER`: inventory staff record physical receipt of goods.
- `canSubmitInvoice` / `VENDOR`: vendors submit their own invoices.
- `canViewReports` / `PURCHASE_MANAGER`, `ACCOUNT_MANAGER`, `INVENTORY_OFFICER`: operational reporting is available to internal business roles.
- `canExportReports` / `PURCHASE_MANAGER`, `ACCOUNT_MANAGER`: exports are limited to roles with procurement or finance reporting needs.
- `canManageCategories` / `INVENTORY_OFFICER`: inventory staff maintain product categories.
- `canManageProducts` / `INVENTORY_OFFICER`: inventory staff maintain the product catalog.

## Data Scope

- Every role is limited to records belonging to the authenticated user's organization. Organization identity is derived by the backend from authentication and cannot be supplied or overridden by the client.
- `VENDOR` is additionally limited to the vendor's own supplier record and that supplier's purchase orders, quotations, and invoices.
- `VENDOR` sees only RFQs addressed to the vendor's own supplier record.
- `VENDOR` can never view quotations or other purchasing data belonging to another vendor.
- `INVENTORY_OFFICER`'s `canViewReports` is limited to inventory and stock reports.
- Role permissions do not widen data scope; the backend must enforce both the permission and the applicable organization or supplier filter on every read and write.

## Separation of Duties

- `canApprovePurchaseOrders` may be used only when `approver_id != creator_id`.
- Reorder approval requires `canApproveReorders` and `approver_id != creator_id`.
- Purchase orders above the configured threshold require `canApproveHighValuePurchaseOrders` from `ACCOUNT_MANAGER`; the high-value approver must satisfy `approver_id != creator_id`.
- Payment approval requires `canApprovePayments` and `approver_id != recorder_id`.
- Payments above the configured threshold require `canCoApproveHighValuePayments` from `PURCHASE_MANAGER`; `co_approver_id != recorder_id` and `co_approver_id != approver_id`.
- Only `PURCHASE_MANAGER` users with `canManagePOApprovalThreshold` may change the purchase-order approval threshold, and only `ACCOUNT_MANAGER` users with `canManagePaymentApprovalThreshold` may change the payment approval threshold.
- Every threshold change is audit-logged with the actor, organization, threshold, old value, new value, and timestamp.
- `IT_ADMIN` cannot change their own role or remove the last active `IT_ADMIN` account.
- All role changes are audit-logged, including the actor, organization, target user, previous role, new role, and timestamp.

### Minimum staffing

If an organization lacks a second eligible user for a required approval, the backend returns a clear error and never bypasses the rule. This staffing requirement and its error behavior must be documented in the admin guide.

### IT_ADMIN safeguards

- User creation and role changes by `IT_ADMIN` are audit-logged.
- `IT_ADMIN` accounts cannot hold business roles.
- Every `VENDOR` user must be linked to exactly one supplier record.

## IT_ADMIN Landing Page

`IT_ADMIN` does not have access to the business dashboard. The defined landing page is the settings and users area, with access to `canViewSettings`, `canManageUsers`, and `canAccessAuditLogs`.

Vendor delivery-status updates are deferred to a later version.

## UI Actions Without Matching Permissions

The following existing UI actions still need implementation or permission wiring:

- Edit and duplicate purchase orders are covered by `canCreatePurchaseOrders` and are allowed only while the purchase order is in `DRAFT`.

## Rule Checks

| Rule | Status before backend enforcement | Finding |
| --- | --- | --- |
| The person who creates a PO cannot approve it. | Breaks | `PURCHASE_MANAGER` has both permissions; backend actor comparison is required even when the role has both capabilities. |
| The person who records a payment cannot approve it. | Breaks | Recording and approval are now separate permissions, but backend actor comparison is still required. |
| Vendors only see their own POs, quotations, and invoices. | Breaks in the frontend | The frontend must not be treated as the enforcement point; backend supplier and organization filters must apply to every query. |
| IT_ADMIN manages users and audit logs but has no business-approval powers. | Holds in the v2 role map | IT_ADMIN has settings, user-management, and audit-log access, but no business dashboard or approval permissions. |
| Nobody can see another organization's data. | Breaks in the frontend | Backend organization scoping must enforce this rule; frontend data isolation is not a security boundary. |

## Appendix A: Current Frontend Matrix (Unchanged)

This appendix records the frontend permission state that existed before v2.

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
