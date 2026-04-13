import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";
import { mockBudgetSummary, mockPurchaseOrders } from "../lib/mockData";
import { Progress } from "./ui/progress";
import { TrendingUp, TrendingDown, IndianRupee, AlertTriangle, Download } from "lucide-react";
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
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from "recharts";

export function BudgetModule() {
  const totalAllocated = mockBudgetSummary.reduce((sum, dept) => sum + dept.allocatedBudget, 0);
  const totalCommitted = mockBudgetSummary.reduce((sum, dept) => sum + dept.committedSpend, 0);
  const totalVariance = mockBudgetSummary.reduce((sum, dept) => sum + dept.variance, 0);
  const utilizationRate = (totalCommitted / totalAllocated) * 100;

  // Prepare chart data
  const budgetData = mockBudgetSummary.map(dept => ({
    id: dept.id,
    name: dept.department,
    allocated: dept.allocatedBudget / 1000,
    spent: dept.committedSpend / 1000,
    variance: dept.variance / 1000,
  }));

  const utilizationData = mockBudgetSummary.map(dept => ({
    id: dept.id,
    name: dept.department,
    utilization: ((dept.committedSpend / dept.allocatedBudget) * 100).toFixed(1),
  }));

  const departmentSpendData = mockBudgetSummary.map(dept => ({
    id: dept.id,
    name: dept.department,
    value: dept.committedSpend,
  }));

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  // Monthly spend trend (mock data)
  const monthlyTrend = [
    { month: 'Jul', spend: 245000 },
    { month: 'Aug', spend: 298000 },
    { month: 'Sep', spend: 312000 },
    { month: 'Oct', spend: 432400 },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2>Budget & Financial Reports</h2>
          <p className="text-muted-foreground">Monitor budget allocation and spending across departments</p>
        </div>
        <Button variant="outline" onClick={() => {
          // Generate CSV data
          const headers = ["Department", "Fiscal Period", "Allocated Budget", "Committed Spend", "Variance", "Utilization %"];
          const rows = mockBudgetSummary.map(dept => {
            const utilization = ((dept.committedSpend / dept.allocatedBudget) * 100).toFixed(1);
            return [
              dept.department,
              dept.fiscalPeriod,
              dept.allocatedBudget.toString(),
              dept.committedSpend.toString(),
              dept.variance.toString(),
              utilization
            ];
          });
          
          const csvContent = [
            headers.join(","),
            ...rows.map(row => row.join(","))
          ].join("\n");
          
          const blob = new Blob([csvContent], { type: 'text/csv' });
          const url = window.URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `budget-report-${new Date().toISOString().split('T')[0]}.csv`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          window.URL.revokeObjectURL(url);
          
          toast.success("Budget report exported successfully");
        }}>
          <Download className="mr-2 h-4 w-4" />
          Export Report
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-1">
              <p className="text-muted-foreground">Total Allocated</p>
              <div className="text-2xl">₹{(totalAllocated / 1000).toFixed(0)}K</div>
              <p className="text-muted-foreground">Q4 2025</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-1">
              <p className="text-muted-foreground">Total Committed</p>
              <div className="text-2xl">₹{(totalCommitted / 1000).toFixed(0)}K</div>
              <div className="flex items-center gap-1">
                <Progress value={utilizationRate} className="h-2 flex-1" />
                <span className="text-muted-foreground">{utilizationRate.toFixed(0)}%</span>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-1">
              <p className="text-muted-foreground">Remaining Budget</p>
              <div className="flex items-center gap-2">
                <div className="text-2xl">₹{(totalVariance / 1000).toFixed(0)}K</div>
                <TrendingUp className="h-5 w-5 text-green-500" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-1">
              <p className="text-muted-foreground">Avg. Utilization</p>
              <div className="text-2xl">{utilizationRate.toFixed(1)}%</div>
              <p className="text-muted-foreground">Across all depts</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Budget vs Spend by Department (in ₹1000s)</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={budgetData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <RechartsTooltip />
                <Legend />
                <Bar dataKey="allocated" fill="#3b82f6" name="Allocated" />
                <Bar dataKey="spent" fill="#10b981" name="Spent" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Department Spend Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={departmentSpendData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {departmentSpendData.map((entry, index) => (
                    <Cell key={entry.id} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <RechartsTooltip formatter={(value: number) => formatCurrency(value)} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Monthly Trend */}
      <Card>
        <CardHeader>
          <CardTitle>Monthly Spending Trend</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={monthlyTrend}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <RechartsTooltip formatter={(value: number) => formatCurrency(value)} />
              <Legend />
              <Line type="monotone" dataKey="spend" stroke="#3b82f6" strokeWidth={2} name="Monthly Spend" />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Department Budget Table */}
      <Card>
        <CardHeader>
          <CardTitle>Department Budget Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Department</TableHead>
                <TableHead>Fiscal Period</TableHead>
                <TableHead>Allocated Budget</TableHead>
                <TableHead>Committed Spend</TableHead>
                <TableHead>Variance</TableHead>
                <TableHead>Utilization</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockBudgetSummary.map((dept) => {
                const utilization = (dept.committedSpend / dept.allocatedBudget) * 100;
                const isOverBudget = utilization > 95;
                const isNearLimit = utilization > 85 && utilization <= 95;

                return (
                  <TableRow key={dept.id}>
                    <TableCell>{dept.department}</TableCell>
                    <TableCell className="text-muted-foreground">{dept.fiscalPeriod}</TableCell>
                    <TableCell>{formatCurrency(dept.allocatedBudget)}</TableCell>
                    <TableCell>{formatCurrency(dept.committedSpend)}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {dept.variance >= 0 ? (
                          <>
                            <TrendingUp className="h-4 w-4 text-green-500" />
                            <span className="text-green-600">{formatCurrency(dept.variance)}</span>
                          </>
                        ) : (
                          <>
                            <TrendingDown className="h-4 w-4 text-red-500" />
                            <span className="text-red-600">{formatCurrency(Math.abs(dept.variance))}</span>
                          </>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span>{utilization.toFixed(1)}%</span>
                          {isOverBudget && <AlertTriangle className="h-4 w-4 text-destructive" />}
                        </div>
                        <Progress 
                          value={utilization} 
                          className="h-2"
                        />
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={
                        isOverBudget ? 'destructive' : 
                        isNearLimit ? 'secondary' : 
                        'default'
                      }>
                        {isOverBudget ? 'Over Budget' : 
                         isNearLimit ? 'Near Limit' : 
                         'On Track'}
                      </Badge>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Alerts & Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-500" />
            Budget Alerts & Recommendations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {mockBudgetSummary
              .filter(dept => (dept.committedSpend / dept.allocatedBudget) * 100 > 85)
              .map((dept) => {
                const utilization = (dept.committedSpend / dept.allocatedBudget) * 100;
                return (
                  <div key={dept.id} className="p-3 border rounded-lg bg-amber-50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-800">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <AlertTriangle className="h-4 w-4 text-amber-600" />
                          <p>{dept.department} approaching budget limit</p>
                        </div>
                        <p className="text-muted-foreground">
                          {utilization.toFixed(1)}% of budget utilized ({formatCurrency(dept.committedSpend)} / {formatCurrency(dept.allocatedBudget)})
                        </p>
                      </div>
                      <Button size="sm" variant="outline" onClick={() => {
                        const remaining = dept.allocatedBudget - dept.committedSpend;
                        const daysRemaining = Math.ceil((new Date('2025-12-31').getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
                        const dailyBudget = remaining / daysRemaining;
                        
                        toast.info(
                          `${dept.department} Budget Review: Remaining ${formatCurrency(remaining)}, ${daysRemaining} days left in Q4, Available per day: ${formatCurrency(dailyBudget)}`,
                          { duration: 5000 }
                        );
                      }}>Review</Button>
                    </div>
                  </div>
                );
              })}
            {mockBudgetSummary.every(dept => (dept.committedSpend / dept.allocatedBudget) * 100 <= 85) && (
              <div className="text-center py-8 text-muted-foreground">
                No budget alerts at this time
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
