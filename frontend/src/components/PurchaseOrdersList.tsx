import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/tooltip";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";
import { Search, Plus, Download, Filter } from "lucide-react";
import { PurchaseOrder } from "../lib/mockData";
import { useData } from "../lib/dataContext";
import { useRole } from "../lib/roleContext";
import { formatCurrency } from "../lib/utils";

interface PurchaseOrdersListProps {
  onSelectOrder: (order: PurchaseOrder) => void;
  onCreateNew: () => void;
}

export function PurchaseOrdersList({ onSelectOrder, onCreateNew }: PurchaseOrdersListProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");
  const { purchaseOrders } = useData();
  const { hasPermission, currentUser } = useRole();

  const getStatusBadgeVariant = (status: string): "success" | "warning" | "info" | "destructive" | "secondary" | "default" | "outline" | "teal" | "navy" | null | undefined => {
    switch (status) {
      case 'approved': return 'success';
      case 'pending': return 'warning';
      case 'completed': return 'info';
      case 'rejected': return 'destructive';
      case 'draft': return 'secondary';
      default: return 'secondary';
    }
  };

  const getPriorityBadgeVariant = (priority: string): "success" | "warning" | "info" | "destructive" | "secondary" | "default" | "outline" | "teal" | "navy" | null | undefined => {
    switch (priority) {
      case 'urgent': return 'destructive';
      case 'high': return 'warning';
      case 'medium': return 'info';
      case 'low': return 'secondary';
      default: return 'secondary';
    }
  };

  // Filter orders
  const filteredOrders = purchaseOrders.filter((order) => {
    const matchesSearch = 
      order.orderId.toString().includes(searchQuery) ||
      order.supplierName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.requestedBy.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === "all" || order.status === statusFilter;
    const matchesPriority = priorityFilter === "all" || order.priority === priorityFilter;
    
    return matchesSearch && matchesStatus && matchesPriority;
  });

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2>Purchase Orders</h2>
          <p className="text-muted-foreground">Manage and track all purchase orders</p>
        </div>
        <div className="flex gap-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="outline">
                <Download className="mr-2 h-4 w-4" />
                Export
              </Button>
            </TooltipTrigger>
            <TooltipContent>Export purchase orders to CSV</TooltipContent>
          </Tooltip>
          {hasPermission('canCreatePurchaseOrders') && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button onClick={onCreateNew}>
                  <Plus className="mr-2 h-4 w-4" />
                  New Purchase Order
                </Button>
              </TooltipTrigger>
              <TooltipContent>Create a new purchase order</TooltipContent>
            </Tooltip>
          )}
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col gap-4 md:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search by PO number, supplier, or requester..."
                className="pl-9"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-[180px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
            <Select value={priorityFilter} onValueChange={setPriorityFilter}>
              <SelectTrigger className="w-full md:w-[180px]">
                <SelectValue placeholder="Priority" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Priority</SelectItem>
                <SelectItem value="low">Low</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="urgent">Urgent</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>PO Number</TableHead>
                <TableHead>Supplier</TableHead>
                <TableHead>Requested By</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Order Date</TableHead>
                <TableHead>Delivery Date</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredOrders.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
                    No purchase orders found
                  </TableCell>
                </TableRow>
              ) : (
                filteredOrders.map((order) => (
                  <TableRow key={order.orderId} className="cursor-pointer hover:bg-muted/50">
                    <TableCell onClick={() => onSelectOrder(order)}>
                      PO-{order.orderId}
                    </TableCell>
                    <TableCell onClick={() => onSelectOrder(order)}>
                      {order.supplierName}
                    </TableCell>
                    <TableCell onClick={() => onSelectOrder(order)}>
                      {order.requestedBy}
                    </TableCell>
                    <TableCell onClick={() => onSelectOrder(order)}>
                      <Badge variant={getStatusBadgeVariant(order.status)}>
                        {order.status}
                      </Badge>
                    </TableCell>
                    <TableCell onClick={() => onSelectOrder(order)}>
                      <Badge variant={getPriorityBadgeVariant(order.priority)}>
                        {order.priority}
                      </Badge>
                    </TableCell>
                    <TableCell onClick={() => onSelectOrder(order)}>
                      {new Date(order.orderDate).toLocaleDateString()}
                    </TableCell>
                    <TableCell onClick={() => onSelectOrder(order)}>
                      {new Date(order.deliveryDate).toLocaleDateString()}
                    </TableCell>
                    <TableCell onClick={() => onSelectOrder(order)} className="text-right">
                      {formatCurrency(order.totalAmount)}
                    </TableCell>
                    <TableCell>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => onSelectOrder(order)}
                          >
                            View
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>View order details</TooltipContent>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Results summary */}
      <div className="text-muted-foreground">
        Showing {filteredOrders.length} of {purchaseOrders.length} purchase orders
      </div>
    </div>
  );
}
