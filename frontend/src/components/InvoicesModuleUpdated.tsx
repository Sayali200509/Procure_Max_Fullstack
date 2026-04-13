import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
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
  DialogClose,
} from "./ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Search, ArrowLeft, Calendar, IndianRupee, FileText, AlertCircle, CheckCircle } from "lucide-react";
import { Invoice } from "../lib/mockData";
import { useData } from "../lib/dataContext";
import { formatCurrency, formatDate } from "../lib/utils";

export function InvoicesModule() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().split('T')[0]);
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  
  const { invoices, recordPayment, purchaseOrders } = useData();

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'paid': return 'default';
      case 'pending': return 'secondary';
      case 'overdue': return 'destructive';
      case 'cancelled': return 'outline';
      default: return 'secondary';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'paid':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'overdue':
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      default:
        return <FileText className="h-4 w-4 text-amber-500" />;
    }
  };

  const handleRecordPayment = () => {
    if (selectedInvoice) {
      recordPayment(selectedInvoice.invoiceId, paymentDate, 'Payment recorded via system');
      setPaymentDialogOpen(false);
      setSelectedInvoice(null);
    }
  };

  const filteredInvoices = invoices.filter((invoice) => {
    const matchesSearch = 
      invoice.invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      invoice.supplierName?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || invoice.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalAmount = invoices.reduce((sum, inv) => sum + inv.amount, 0);
  const pendingAmount = invoices.filter(i => i.status === 'pending').reduce((sum, inv) => sum + inv.amount, 0);
  const overdueAmount = invoices.filter(i => i.status === 'overdue').reduce((sum, inv) => sum + inv.amount, 0);
  const paidAmount = invoices.filter(i => i.status === 'paid').reduce((sum, inv) => sum + inv.amount, 0);

  if (selectedInvoice) {
    const relatedPO = purchaseOrders.find(po => po.orderId === selectedInvoice.purchaseOrderId);

    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => setSelectedInvoice(null)}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <div className="flex items-center gap-3">
                <h2>Invoice {selectedInvoice.invoiceNumber}</h2>
                <Badge variant={getStatusBadgeVariant(selectedInvoice.status)}>
                  {selectedInvoice.status}
                </Badge>
              </div>
              <p className="text-muted-foreground">
                Issued on {formatDate(selectedInvoice.issuedDate)}
              </p>
            </div>
          </div>
          {selectedInvoice.status === 'pending' && (
            <Dialog open={paymentDialogOpen} onOpenChange={setPaymentDialogOpen}>
              <DialogTrigger asChild>
                <Button>Record Payment</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Record Payment</DialogTitle>
                  <DialogDescription>
                    Record payment for invoice {selectedInvoice.invoiceNumber}
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label>Invoice Amount</Label>
                    <div className="p-3 bg-muted rounded-lg">
                      {formatCurrency(selectedInvoice.amount)}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="payment-date">Payment Date</Label>
                    <Input 
                      id="payment-date" 
                      type="date" 
                      value={paymentDate}
                      onChange={(e) => setPaymentDate(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="payment-method">Payment Method</Label>
                    <Select>
                      <SelectTrigger id="payment-method">
                        <SelectValue placeholder="Select payment method" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="bank-transfer">Bank Transfer</SelectItem>
                        <SelectItem value="check">Check</SelectItem>
                        <SelectItem value="credit-card">Credit Card</SelectItem>
                        <SelectItem value="wire">Wire Transfer</SelectItem>
                        <SelectItem value="upi">UPI</SelectItem>
                        <SelectItem value="neft">NEFT/RTGS</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="reference">Reference Number</Label>
                    <Input id="reference" placeholder="Transaction reference" />
                  </div>
                </div>
                <DialogFooter>
                  <DialogClose asChild>
                    <Button variant="outline">Cancel</Button>
                  </DialogClose>
                  <Button onClick={handleRecordPayment}>Confirm Payment</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          )}
        </div>

        {/* Invoice Details Cards */}
        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-start gap-3">
                <Calendar className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div className="space-y-1">
                  <p className="text-muted-foreground">Due Date</p>
                  <p>{formatDate(selectedInvoice.dueDate)}</p>
                  {selectedInvoice.status === 'overdue' && (
                    <Badge variant="destructive" className="mt-1">Overdue</Badge>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-start gap-3">
                <IndianRupee className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div className="space-y-1">
                  <p className="text-muted-foreground">Amount</p>
                  <p className="text-xl">{formatCurrency(selectedInvoice.amount)}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-start gap-3">
                <FileText className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div className="space-y-1">
                  <p className="text-muted-foreground">Purchase Order</p>
                  <p>PO-{selectedInvoice.purchaseOrderId}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-start gap-3">
                {getStatusIcon(selectedInvoice.status)}
                <div className="space-y-1">
                  <p className="text-muted-foreground">Status</p>
                  <Badge variant={getStatusBadgeVariant(selectedInvoice.status)}>
                    {selectedInvoice.status}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="details" className="space-y-4">
          <TabsList>
            <TabsTrigger value="details">Invoice Details</TabsTrigger>
            <TabsTrigger value="po">Purchase Order</TabsTrigger>
            <TabsTrigger value="payment">Payment History</TabsTrigger>
          </TabsList>

          <TabsContent value="details">
            <Card>
              <CardHeader>
                <CardTitle>Invoice Information</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-6 md:grid-cols-2">
                  <div className="space-y-4">
                    <div>
                      <p className="text-muted-foreground mb-1">Invoice Number</p>
                      <p>{selectedInvoice.invoiceNumber}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground mb-1">Supplier</p>
                      <p>{selectedInvoice.supplierName}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground mb-1">Issued Date</p>
                      <p>{formatDate(selectedInvoice.issuedDate)}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground mb-1">Due Date</p>
                      <p>{formatDate(selectedInvoice.dueDate)}</p>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div>
                      <p className="text-muted-foreground mb-1">Amount</p>
                      <p>{formatCurrency(selectedInvoice.amount)}</p>
                    </div>
                    {selectedInvoice.paymentDate && (
                      <div>
                        <p className="text-muted-foreground mb-1">Payment Date</p>
                        <p>{formatDate(selectedInvoice.paymentDate)}</p>
                      </div>
                    )}
                    {selectedInvoice.approvedBy && (
                      <div>
                        <p className="text-muted-foreground mb-1">Approved By</p>
                        <p>{selectedInvoice.approvedBy}</p>
                      </div>
                    )}
                    {selectedInvoice.notes && (
                      <div>
                        <p className="text-muted-foreground mb-1">Notes</p>
                        <p>{selectedInvoice.notes}</p>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="po">
            <Card>
              <CardHeader>
                <CardTitle>Related Purchase Order</CardTitle>
              </CardHeader>
              <CardContent>
                {relatedPO ? (
                  <div className="space-y-6">
                    <div className="grid gap-4 md:grid-cols-2">
                      <div>
                        <p className="text-muted-foreground mb-1">PO Number</p>
                        <p>PO-{relatedPO.orderId}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground mb-1">Status</p>
                        <Badge>{relatedPO.status}</Badge>
                      </div>
                      <div>
                        <p className="text-muted-foreground mb-1">Order Date</p>
                        <p>{formatDate(relatedPO.orderDate)}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground mb-1">Total Amount</p>
                        <p>{formatCurrency(relatedPO.totalAmount)}</p>
                      </div>
                    </div>

                    <div>
                      <h4 className="mb-3">Order Items</h4>
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Product</TableHead>
                            <TableHead>Quantity</TableHead>
                            <TableHead>Unit Price</TableHead>
                            <TableHead className="text-right">Total</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {relatedPO.items.map((item) => (
                            <TableRow key={item.orderItemId}>
                              <TableCell>{item.productName}</TableCell>
                              <TableCell>{item.quantity}</TableCell>
                              <TableCell>{formatCurrency(item.unitPrice)}</TableCell>
                              <TableCell className="text-right">{formatCurrency(item.lineTotal)}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    No purchase order found
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="payment">
            <Card>
              <CardHeader>
                <CardTitle>Payment History</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {selectedInvoice.status === 'paid' && selectedInvoice.paymentDate ? (
                    <div className="p-4 border rounded-lg">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="mb-1">Payment Recorded</p>
                          <p className="text-muted-foreground">{formatDate(selectedInvoice.paymentDate)}</p>
                        </div>
                        <div className="text-right">
                          <p>{formatCurrency(selectedInvoice.amount)}</p>
                          <p className="text-muted-foreground">{selectedInvoice.notes}</p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      No payment history available
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    );
  }

  // Main List View
  return (
    <div className="space-y-4">
      {/* Header */}
      <div>
        <h2>Invoices & Payments</h2>
        <p className="text-muted-foreground">Track and manage all invoices</p>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-1">
              <p className="text-muted-foreground">Total Invoices</p>
              <div className="text-2xl">{formatCurrency(totalAmount)}</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-1">
              <p className="text-muted-foreground">Pending</p>
              <div className="text-2xl">{formatCurrency(pendingAmount)}</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-1">
              <p className="text-muted-foreground">Overdue</p>
              <div className="flex items-center gap-2">
                <div className="text-2xl">{formatCurrency(overdueAmount)}</div>
                {overdueAmount > 0 && <AlertCircle className="h-5 w-5 text-destructive" />}
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-1">
              <p className="text-muted-foreground">Paid</p>
              <div className="flex items-center gap-2">
                <div className="text-2xl">{formatCurrency(paidAmount)}</div>
                <CheckCircle className="h-5 w-5 text-green-500" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col gap-4 md:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search by invoice number or supplier..."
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
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="paid">Paid</SelectItem>
                <SelectItem value="overdue">Overdue</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Invoices Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Invoice Number</TableHead>
                <TableHead>Supplier</TableHead>
                <TableHead>Issued Date</TableHead>
                <TableHead>Due Date</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredInvoices.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                    No invoices found
                  </TableCell>
                </TableRow>
              ) : (
                filteredInvoices.map((invoice) => (
                  <TableRow key={invoice.invoiceId} className="cursor-pointer hover:bg-muted/50">
                    <TableCell onClick={() => setSelectedInvoice(invoice)}>
                      {invoice.invoiceNumber}
                    </TableCell>
                    <TableCell onClick={() => setSelectedInvoice(invoice)}>
                      {invoice.supplierName}
                    </TableCell>
                    <TableCell onClick={() => setSelectedInvoice(invoice)}>
                      {formatDate(invoice.issuedDate)}
                    </TableCell>
                    <TableCell onClick={() => setSelectedInvoice(invoice)}>
                      {formatDate(invoice.dueDate)}
                    </TableCell>
                    <TableCell onClick={() => setSelectedInvoice(invoice)}>
                      {formatCurrency(invoice.amount)}
                    </TableCell>
                    <TableCell onClick={() => setSelectedInvoice(invoice)}>
                      <div className="flex items-center gap-2">
                        {getStatusIcon(invoice.status)}
                        <Badge variant={getStatusBadgeVariant(invoice.status)}>
                          {invoice.status}
                        </Badge>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setSelectedInvoice(invoice)}
                      >
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
