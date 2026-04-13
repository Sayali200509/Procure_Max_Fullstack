import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { formatCurrency } from "../lib/utils";
import { toast } from "sonner";
import { useData } from "../lib/dataContext";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";
import { Search, AlertTriangle, Package, TrendingDown, AlertCircle } from "lucide-react";
import { mockInventoryItems, mockLowStockProducts, InventoryItem, LowStockProduct } from "../lib/mockData";
import { Progress } from "./ui/progress";

interface InventoryModuleProps {
  onCreateReorder?: (product: LowStockProduct) => void;
}

export function InventoryModule({ onCreateReorder }: InventoryModuleProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [showAdjustDialog, setShowAdjustDialog] = useState(false);
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [adjustmentData, setAdjustmentData] = useState({ newStock: "", reason: "" });
  const { updateInventoryItem } = useData();

  const getStatusBadgeVariant = (status: string): "success" | "warning" | "info" | "destructive" | "secondary" | "default" | "outline" | "teal" | "navy" | null | undefined => {
    switch (status) {
      case 'in-stock': return 'success';
      case 'low-stock': return 'warning';
      case 'out-of-stock': return 'destructive';
      case 'overstocked': return 'info';
      default: return 'secondary';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'out-of-stock':
        return <AlertCircle className="h-4 w-4 text-destructive" />;
      case 'low-stock':
        return <AlertTriangle className="h-4 w-4 text-amber-500" />;
      default:
        return <Package className="h-4 w-4 text-green-500" />;
    }
  };

  const filteredItems = mockInventoryItems.filter((item) => {
    const matchesSearch = 
      item.itemName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.location.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || item.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const lowStockCount = mockInventoryItems.filter(i => i.status === 'low-stock').length;
  const outOfStockCount = mockInventoryItems.filter(i => i.status === 'out-of-stock').length;
  const totalValue = mockInventoryItems.reduce((sum, item) => sum + (item.currentStock * 50), 0); // Simplified value calc

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2>Inventory Management</h2>
        <p className="text-muted-foreground">Monitor stock levels and manage inventory</p>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-1">
              <p className="text-muted-foreground">Total Items</p>
              <div className="text-2xl">{mockInventoryItems.length}</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-1">
              <p className="text-muted-foreground">Low Stock Items</p>
              <div className="flex items-center gap-2">
                <div className="text-2xl">{lowStockCount}</div>
                <AlertTriangle className="h-5 w-5 text-amber-500" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-1">
              <p className="text-muted-foreground">Out of Stock</p>
              <div className="flex items-center gap-2">
                <div className="text-2xl">{outOfStockCount}</div>
                <AlertCircle className="h-5 w-5 text-destructive" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-1">
              <p className="text-muted-foreground">Estimated Value</p>
              <div className="text-2xl">{formatCurrency(totalValue)}</div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Low Stock Alerts */}
      {mockLowStockProducts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-500" />
              Low Stock Alerts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {mockLowStockProducts.map((product) => (
                <div key={product.productId} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p>{product.productName}</p>
                      <Badge variant="secondary">ID: {product.productId}</Badge>
                    </div>
                    <div className="flex items-center gap-4 mt-2">
                      <div className="flex-1 max-w-xs">
                        <div className="flex justify-between mb-1">
                          <span className="text-muted-foreground">Stock Level</span>
                          <span className="text-muted-foreground">
                            {product.currentStock} / {product.threshold}
                          </span>
                        </div>
                        <Progress 
                          value={(product.currentStock / product.threshold) * 100} 
                          className="h-2"
                        />
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-muted-foreground">Recommended Order</p>
                      <p>{product.recommendedOrderQty} units</p>
                    </div>
                    <Button size="sm" onClick={() => {
                      if (onCreateReorder) {
                        onCreateReorder(product);
                      }
                    }}>Create Reorder</Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col gap-4 md:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search inventory..."
                className="pl-9"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-[200px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="in-stock">In Stock</SelectItem>
                <SelectItem value="low-stock">Low Stock</SelectItem>
                <SelectItem value="out-of-stock">Out of Stock</SelectItem>
                <SelectItem value="overstocked">Overstocked</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Inventory Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Item Name</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Current Stock</TableHead>
                <TableHead>Max Capacity</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Preferred Supplier</TableHead>
                <TableHead>Last Ordered</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredItems.map((item) => (
                <TableRow key={item.inventoryId}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {getStatusIcon(item.status)}
                      {item.itemName}
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{item.location}</TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <div>{item.currentStock} {item.unit}</div>
                      <Progress 
                        value={(item.currentStock / item.maxCapacity) * 100}
                        className="h-1 w-20"
                      />
                    </div>
                  </TableCell>
                  <TableCell>{item.maxCapacity} {item.unit}</TableCell>
                  <TableCell>
                    <Badge variant={getStatusBadgeVariant(item.status)}>
                      {item.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {item.preferredSupplierName || 'N/A'}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {item.lastOrdered ? new Date(item.lastOrdered).toLocaleDateString() : 'Never'}
                  </TableCell>
                  <TableCell>
                    <Dialog open={selectedItem?.inventoryId === item.inventoryId && showAdjustDialog} onOpenChange={(open) => {
                      setShowAdjustDialog(open);
                      if (!open) {
                        setSelectedItem(null);
                        setAdjustmentData({ newStock: "", reason: "" });
                      }
                    }}>
                      <DialogTrigger asChild>
                        <Button variant="ghost" size="sm" onClick={() => {
                          setSelectedItem(item);
                          setAdjustmentData({ newStock: item.currentStock.toString(), reason: "" });
                          setShowAdjustDialog(true);
                        }}>
                          Adjust
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>Adjust Stock Level</DialogTitle>
                          <DialogDescription>
                            Update the stock level for {item.itemName}
                          </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                          <div className="space-y-2">
                            <Label>Current Stock</Label>
                            <div className="p-3 bg-muted rounded-lg">
                              {item.currentStock} {item.unit}
                            </div>
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="new-stock">New Stock Level</Label>
                            <Input
                              id="new-stock"
                              type="number"
                              value={adjustmentData.newStock}
                              onChange={(e) => setAdjustmentData({ ...adjustmentData, newStock: e.target.value })}
                              placeholder="Enter new stock level"
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="reason">Reason for Adjustment</Label>
                            <Input
                              id="reason"
                              value={adjustmentData.reason}
                              onChange={(e) => setAdjustmentData({ ...adjustmentData, reason: e.target.value })}
                              placeholder="e.g., Manual count, damaged goods, etc."
                            />
                          </div>
                        </div>
                        <DialogFooter>
                          <Button variant="outline" onClick={() => {
                            setShowAdjustDialog(false);
                            setSelectedItem(null);
                            setAdjustmentData({ newStock: "", reason: "" });
                          }}>Cancel</Button>
                          <Button onClick={() => {
                            if (!adjustmentData.newStock || !adjustmentData.reason) {
                              toast.error("Please fill in all fields");
                              return;
                            }
                            const newStock = parseInt(adjustmentData.newStock);
                            let newStatus: 'in-stock' | 'low-stock' | 'out-of-stock' | 'overstocked' = 'in-stock';
                            if (newStock === 0) newStatus = 'out-of-stock';
                            else if (newStock < item.maxCapacity * 0.2) newStatus = 'low-stock';
                            else if (newStock > item.maxCapacity) newStatus = 'overstocked';
                            
                            updateInventoryItem(item.inventoryId, {
                              ...item,
                              currentStock: newStock,
                              status: newStatus,
                            });
                            toast.success("Stock level updated successfully");
                            setShowAdjustDialog(false);
                            setSelectedItem(null);
                            setAdjustmentData({ newStock: "", reason: "" });
                          }}>Update Stock</Button>
                        </DialogFooter>
                      </DialogContent>
                    </Dialog>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <div className="text-muted-foreground">
        Showing {filteredItems.length} of {mockInventoryItems.length} items
      </div>
    </div>
  );
}
