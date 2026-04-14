import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/tooltip";
import { 
  ShoppingCart, 
  AlertCircle, 
  FileText, 
  IndianRupee, 
  TrendingUp, 
  Package, 
  CheckCircle,
  Clock,
  AlertTriangle,
  Eye,
  Plus
} from "lucide-react";
import { 
  mockPurchaseOrders, 
  mockInvoices, 
  mockLowStockProducts, 
  mockBudgetSummary,
  mockSuppliers,
  PurchaseOrder,
  LowStockProduct
} from "../lib/mockData";
import { formatCurrency } from "../lib/utils";
import { toast } from "sonner";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as RechartsTooltip, 
  Legend, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from "recharts";

interface DashboardOverviewProps {
  onCreateReorder?: (product: LowStockProduct) => void;
  onReviewBudget?: () => void;
}

export function DashboardOverview({ onCreateReorder, onReviewBudget }: DashboardOverviewProps) {
  // Calculate KPIs
  const totalSpend = mockBudgetSummary.reduce((sum, dept) => sum + dept.committedSpend, 0);
  const pendingApprovals = mockPurchaseOrders.filter(po => po.status === 'pending').length;
  const lowStockCount = mockLowStockProducts.length;
  const openInvoices = mockInvoices.filter(inv => inv.status === 'pending' || inv.status === 'overdue').length;

  // Top suppliers by spend
  const supplierSpend = mockPurchaseOrders
    .filter(po => po.status === 'approved' || po.status === 'completed')
    .reduce((acc, po) => {
      const existing = acc.find(s => s.supplierId === po.supplierId);
      if (existing) {
        existing.amount += po.totalAmount;
      } else {
        acc.push({ 
          supplierId: po.supplierId, 
          name: po.supplierName || '', 
          amount: po.totalAmount,
          uniqueKey: `supplier-${po.supplierId}`
        });
      }
      return acc;
    }, [] as { supplierId: number; name: string; amount: number; uniqueKey: string }[])
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5);

  // PO Status distribution
  const poStatusData = [
    { id: 'po-status-pending', name: 'Pending', value: mockPurchaseOrders.filter(po => po.status === 'pending').length, color: '#f59e0b' },
    { id: 'po-status-approved', name: 'Approved', value: mockPurchaseOrders.filter(po => po.status === 'approved').length, color: '#10b981' },
    { id: 'po-status-completed', name: 'Completed', value: mockPurchaseOrders.filter(po => po.status === 'completed').length, color: '#3b82f6' },
    { id: 'po-status-rejected', name: 'Rejected', value: mockPurchaseOrders.filter(po => po.status === 'rejected').length, color: '#ef4444' },
  ];

  // Budget by department
  const budgetData = mockBudgetSummary.map((dept, index) => ({
    id: `budget-${dept.budgetId}-${index}`,
    name: dept.department,
    allocated: dept.allocatedBudget / 1000,
    spent: dept.committedSpend / 1000,
    variance: dept.variance / 1000,
  }));

  // Upcoming deliveries
  const upcomingDeliveries = mockPurchaseOrders
    .filter(po => po.status === 'approved' || po.status === 'pending')
    .sort((a, b) => new Date(a.deliveryDate).getTime() - new Date(b.deliveryDate).getTime())
    .slice(0, 5)
    .map((po, index) => ({ ...po, uniqueKey: `delivery-${po.orderId}-${index}` }));

  return (
    <div className="space-y-6">
      {/* KPI Cards with Gradients */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Tooltip>
          <TooltipTrigger asChild>
            <Card className="kpi-card-gradient kpi-card-navy cursor-pointer">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-navy">Total Spend</CardTitle>
                <IndianRupee className="h-4 w-4 text-navy" />
              </CardHeader>
              <CardContent>
                <div className="space-y-1">
                  <div className="text-2xl text-navy">{formatCurrency(totalSpend)}</div>
                  <p className="text-muted-foreground">Q4 2025</p>
                </div>
              </CardContent>
            </Card>
          </TooltipTrigger>
          <TooltipContent>Click to view detailed budget breakdown</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Card className="kpi-card-gradient kpi-card-teal cursor-pointer">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-teal">Pending Approvals</CardTitle>
                <Clock className="h-4 w-4 text-teal" />
              </CardHeader>
              <CardContent>
                <div className="space-y-1">
                  <div className="text-2xl text-teal">{pendingApprovals}</div>
                  <p className="text-muted-foreground">Purchase orders</p>
                </div>
              </CardContent>
            </Card>
          </TooltipTrigger>
          <TooltipContent>Click to view pending purchase orders</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Card className="kpi-card-gradient cursor-pointer">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-warning">Low Stock Alerts</CardTitle>
                <AlertCircle className="h-4 w-4 text-warning" />
              </CardHeader>
              <CardContent>
                <div className="space-y-1">
                  <div className="text-2xl text-warning">{lowStockCount}</div>
                  <p className="text-muted-foreground">Items need reorder</p>
                </div>
              </CardContent>
            </Card>
          </TooltipTrigger>
          <TooltipContent>Click to view low stock items and create reorders</TooltipContent>
        </Tooltip>

        <Tooltip>
          <TooltipTrigger asChild>
            <Card className="kpi-card-gradient cursor-pointer">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-info">Open Invoices</CardTitle>
                <FileText className="h-4 w-4 text-info" />
              </CardHeader>
              <CardContent>
                <div className="space-y-1">
                  <div className="text-2xl text-info">{openInvoices}</div>
                  <p className="text-muted-foreground">Awaiting payment</p>
                </div>
              </CardContent>
            </Card>
          </TooltipTrigger>
          <TooltipContent>Click to view open invoices and make payments</TooltipContent>
        </Tooltip>
      </div>

      {/* Budget Alerts */}
      {mockBudgetSummary.filter(dept => {
        const utilization = (dept.committedSpend / dept.allocatedBudget) * 100;
        return utilization >= 75;
      }).length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-500" />
              Budget Alerts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {mockBudgetSummary
                .filter(dept => {
                  const utilization = (dept.committedSpend / dept.allocatedBudget) * 100;
                  return utilization >= 75;
                })
                .map((dept, index) => {
                  const utilization = (dept.committedSpend / dept.allocatedBudget) * 100;
                  return (
                    <div key={`budget-alert-${dept.budgetId}-${index}`} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <AlertTriangle className="h-4 w-4 text-amber-500" />
                          <p>{dept.department} approaching budget limit</p>
                        </div>
                        <p className="text-muted-foreground">
                          {utilization.toFixed(1)}% of budget utilized ({formatCurrency(dept.committedSpend)} / {formatCurrency(dept.allocatedBudget)})
                        </p>
                      </div>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button size="sm" variant="outline" onClick={() => {
                            if (onReviewBudget) {
                              onReviewBudget();
                            }
                          }}>
                            <Eye className="h-3.5 w-3.5 mr-1.5" />
                            Review
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>View detailed budget breakdown</TooltipContent>
                      </Tooltip>
                    </div>
                  );
                })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Charts Row */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Budget by Department (in ₹1000s)</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={budgetData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <RechartsTooltip />
                <Legend />
                <Bar key="allocated" dataKey="allocated" fill="#3b82f6" name="Allocated" />
                <Bar key="spent" dataKey="spent" fill="#10b981" name="Spent" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Purchase Order Status</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={poStatusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {poStatusData.map((entry) => (
                    <Cell key={entry.id} fill={entry.color} />
                  ))}
                </Pie>
                <RechartsTooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Tables Row */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Top Suppliers by Spend</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {supplierSpend.map((supplier) => (
                <div key={supplier.uniqueKey} className="flex items-center justify-between">
                  <div>
                    <div>{supplier.name}</div>
                    <div className="text-muted-foreground">Supplier ID: {supplier.supplierId}</div>
                  </div>
                  <div>{formatCurrency(supplier.amount)}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Upcoming Deliveries</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {upcomingDeliveries.map((po) => (
                <div key={po.uniqueKey} className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span>PO-{po.orderId}</span>
                      <Badge variant={po.priority === 'urgent' ? 'destructive' : po.priority === 'high' ? 'default' : 'secondary'}>
                        {po.priority}
                      </Badge>
                    </div>
                    <div className="text-muted-foreground">{po.supplierName}</div>
                  </div>
                  <div className="text-right">
                    <div>{new Date(po.deliveryDate).toLocaleDateString()}</div>
                    <div className="text-muted-foreground">{formatCurrency(po.totalAmount)}</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Low Stock Alerts */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-500" />
            Low Stock Alerts
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {mockLowStockProducts.map((product, index) => (
              <div key={`low-stock-${product.productId}-${index}`} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex-1">
                  <div>{product.productName}</div>
                  <div className="text-muted-foreground">
                    Current: {product.currentStock} | Threshold: {product.threshold}
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div>Recommended Order</div>
                    <div>{product.recommendedOrderQty} units</div>
                  </div>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button size="sm" onClick={() => {
                        if (onCreateReorder) {
                          onCreateReorder(product);
                        }
                      }}>
                        <Plus className="h-3.5 w-3.5 mr-1.5" />
                        Create Reorder
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      Create reorder request for {product.productName}
                    </TooltipContent>
                  </Tooltip>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
