import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Separator } from "./ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";
import { 
  ArrowLeft, 
  CheckCircle, 
  XCircle, 
  Edit, 
  Copy,
  Building2,
  Calendar,
  User,
  IndianRupee
} from "lucide-react";
import { PurchaseOrder } from "../lib/mockData";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "./ui/dialog";
import { Textarea } from "./ui/textarea";
import { Label } from "./ui/label";
import { useState } from "react";
import { useData } from "../lib/dataContext";
import { formatCurrency } from "../lib/utils";

interface PurchaseOrderDetailProps {
  order: PurchaseOrder;
  onBack: () => void;
}

export function PurchaseOrderDetail({ order, onBack }: PurchaseOrderDetailProps) {
  const [rejectReason, setRejectReason] = useState("");
  const [approvalNotes, setApprovalNotes] = useState("");
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [approveDialogOpen, setApproveDialogOpen] = useState(false);
  
  const { 
    approvePurchaseOrder, 
    rejectPurchaseOrder, 
    deletePurchaseOrder,
    addPurchaseOrder,
    suppliers,
    invoices 
  } = useData();

  const supplier = suppliers.find(s => s.supplierId === order.supplierId);
  const relatedInvoices = invoices.filter(inv => inv.purchaseOrderId === order.orderId);

  const handleApprove = () => {
    approvePurchaseOrder(order.orderId, 'David Miller', approvalNotes);
    setApprovalNotes("");
    setApproveDialogOpen(false);
    onBack();
  };

  const handleReject = () => {
    if (rejectReason.trim()) {
      rejectPurchaseOrder(order.orderId, rejectReason, 'David Miller');
      setRejectReason("");
      setRejectDialogOpen(false);
      onBack();
    }
  };

  const handleDuplicate = () => {
    const newOrder: PurchaseOrder = {
      ...order,
      orderId: Math.max(...[1001, 1002, 1003, 1004, 1005, 1006]) + Math.floor(Math.random() * 1000),
      orderDate: new Date().toISOString(),
      status: 'draft',
      approvedBy: undefined,
      rejectionReason: undefined,
      pendingApprovals: [],
    };
    addPurchaseOrder(newOrder);
    onBack();
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'approved': return 'default';
      case 'pending': return 'secondary';
      case 'completed': return 'outline';
      case 'rejected': return 'destructive';
      default: return 'secondary';
    }
  };

  const getPriorityBadgeVariant = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'destructive';
      case 'high': return 'default';
      case 'medium': return 'secondary';
      case 'low': return 'outline';
      default: return 'secondary';
    }
  };

  const getApprovalStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'rejected':
        return <XCircle className="h-5 w-5 text-red-500" />;
      default:
        return <div className="h-5 w-5 rounded-full border-2 border-muted-foreground" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={onBack}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h2>Purchase Order PO-{order.orderId}</h2>
              <Badge variant={getStatusBadgeVariant(order.status)}>
                {order.status}
              </Badge>
              <Badge variant={getPriorityBadgeVariant(order.priority)}>
                {order.priority}
              </Badge>
            </div>
            <p className="text-muted-foreground">
              Created on {new Date(order.orderDate).toLocaleDateString()}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
          {order.status === 'pending' && (
            <>
              <Dialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
                <DialogTrigger asChild>
                  <Button variant="destructive">
                    <XCircle className="mr-2 h-4 w-4" />
                    Reject
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Reject Purchase Order</DialogTitle>
                    <DialogDescription>
                      Please provide a reason for rejecting this purchase order.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label htmlFor="reject-reason">Rejection Reason</Label>
                      <Textarea
                        id="reject-reason"
                        placeholder="Enter reason for rejection..."
                        value={rejectReason}
                        onChange={(e) => setRejectReason(e.target.value)}
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <DialogClose asChild>
                      <Button variant="outline">Cancel</Button>
                    </DialogClose>
                    <Button 
                      variant="destructive" 
                      onClick={handleReject}
                      disabled={!rejectReason.trim()}
                    >
                      Confirm Rejection
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>

              <Dialog open={approveDialogOpen} onOpenChange={setApproveDialogOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <CheckCircle className="mr-2 h-4 w-4" />
                    Approve
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Approve Purchase Order</DialogTitle>
                    <DialogDescription>
                      Review and approve this purchase order for {formatCurrency(order.totalAmount)}.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label htmlFor="approval-notes">Notes (Optional)</Label>
                      <Textarea
                        id="approval-notes"
                        placeholder="Add any notes or conditions..."
                        value={approvalNotes}
                        onChange={(e) => setApprovalNotes(e.target.value)}
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <DialogClose asChild>
                      <Button variant="outline">Cancel</Button>
                    </DialogClose>
                    <Button onClick={handleApprove}>Confirm Approval</Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </>
          )}
          <Button variant="outline" disabled>
            <Edit className="mr-2 h-4 w-4" />
            Edit
          </Button>
          <Button variant="outline" onClick={handleDuplicate}>
            <Copy className="mr-2 h-4 w-4" />
            Duplicate
          </Button>
        </div>
      </div>

      {/* Key Information Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <Building2 className="h-5 w-5 text-muted-foreground mt-0.5" />
              <div className="space-y-1">
                <p className="text-muted-foreground">Supplier</p>
                <p>{order.supplierName}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <User className="h-5 w-5 text-muted-foreground mt-0.5" />
              <div className="space-y-1">
                <p className="text-muted-foreground">Requested By</p>
                <p>{order.requestedBy}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <Calendar className="h-5 w-5 text-muted-foreground mt-0.5" />
              <div className="space-y-1">
                <p className="text-muted-foreground">Delivery Date</p>
                <p>{new Date(order.deliveryDate).toLocaleDateString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <IndianRupee className="h-5 w-5 text-muted-foreground mt-0.5" />
              <div className="space-y-1">
                <p className="text-muted-foreground">Total Amount</p>
                <p>{formatCurrency(order.totalAmount)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="items" className="space-y-4">
        <TabsList>
          <TabsTrigger value="items">Items</TabsTrigger>
          <TabsTrigger value="workflow">Workflow Timeline</TabsTrigger>
          <TabsTrigger value="invoices">Invoices</TabsTrigger>
          <TabsTrigger value="supplier">Supplier Details</TabsTrigger>
        </TabsList>

        <TabsContent value="items">
          <Card>
            <CardHeader>
              <CardTitle>Order Items</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead>SKU</TableHead>
                    <TableHead className="text-right">Quantity</TableHead>
                    <TableHead className="text-right">Unit Price</TableHead>
                    <TableHead className="text-right">Line Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {order.items.map((item) => (
                    <TableRow key={item.orderItemId}>
                      <TableCell>{item.productName}</TableCell>
                      <TableCell className="text-muted-foreground">{item.sku}</TableCell>
                      <TableCell className="text-right">{item.quantity}</TableCell>
                      <TableCell className="text-right">{formatCurrency(item.unitPrice)}</TableCell>
                      <TableCell className="text-right">{formatCurrency(item.lineTotal)}</TableCell>
                    </TableRow>
                  ))}
                  <TableRow>
                    <TableCell colSpan={4} className="text-right">Total</TableCell>
                    <TableCell className="text-right">{formatCurrency(order.totalAmount)}</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="workflow">
          <Card>
            <CardHeader>
              <CardTitle>Approval Workflow</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {order.pendingApprovals.map((approval, index) => (
                  <div key={approval.approvalId} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      {getApprovalStatusIcon(approval.status)}
                      {index < order.pendingApprovals.length - 1 && (
                        <div className="w-0.5 h-full bg-border mt-2" />
                      )}
                    </div>
                    <div className="flex-1 pb-6">
                      <div className="flex items-center justify-between mb-1">
                        <div>
                          <span className="mr-2">{approval.approverRole}</span>
                          <span className="text-muted-foreground">({approval.approverName})</span>
                        </div>
                        <Badge variant={getStatusBadgeVariant(approval.status)}>
                          {approval.status}
                        </Badge>
                      </div>
                      <p className="text-muted-foreground mb-1">
                        {new Date(approval.actionDate).toLocaleString()}
                      </p>
                      {approval.notes && (
                        <p className="text-muted-foreground mt-2">{approval.notes}</p>
                      )}
                    </div>
                  </div>
                ))}
                {order.rejectionReason && (
                  <div className="p-4 bg-destructive/10 border border-destructive/20 rounded-lg">
                    <div className="flex items-start gap-2">
                      <XCircle className="h-5 w-5 text-destructive mt-0.5" />
                      <div>
                        <p>Rejection Reason</p>
                        <p className="text-muted-foreground mt-1">{order.rejectionReason}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="invoices">
          <Card>
            <CardHeader>
              <CardTitle>Related Invoices</CardTitle>
            </CardHeader>
            <CardContent>
              {relatedInvoices.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No invoices found for this purchase order
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Invoice Number</TableHead>
                      <TableHead>Issued Date</TableHead>
                      <TableHead>Due Date</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Amount</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {relatedInvoices.map((invoice) => (
                      <TableRow key={invoice.invoiceId}>
                        <TableCell>{invoice.invoiceNumber}</TableCell>
                        <TableCell>{new Date(invoice.issuedDate).toLocaleDateString()}</TableCell>
                        <TableCell>{new Date(invoice.dueDate).toLocaleDateString()}</TableCell>
                        <TableCell>
                          <Badge variant={invoice.status === 'paid' ? 'default' : invoice.status === 'overdue' ? 'destructive' : 'secondary'}>
                            {invoice.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">{formatCurrency(invoice.amount)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="supplier">
          <Card>
            <CardHeader>
              <CardTitle>Supplier Information</CardTitle>
            </CardHeader>
            <CardContent>
              {supplier && (
                <div className="grid gap-6 md:grid-cols-2">
                  <div className="space-y-4">
                    <div>
                      <p className="text-muted-foreground mb-1">Company Name</p>
                      <p>{supplier.supplierName}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground mb-1">Contact Person</p>
                      <p>{supplier.contactPerson}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground mb-1">Email</p>
                      <p>{supplier.email}</p>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <p className="text-muted-foreground mb-1">Phone</p>
                      <p>{supplier.phone}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground mb-1">Address</p>
                      <p>{supplier.address}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground mb-1">Status</p>
                      <Badge variant={supplier.active ? 'default' : 'secondary'}>
                        {supplier.active ? 'Active' : 'Inactive'}
                      </Badge>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
