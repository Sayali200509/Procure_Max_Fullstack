import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Search, ArrowLeft, CheckCircle, XCircle, Clock } from "lucide-react";
import { mockQuotations, Quotation } from "../lib/mockData";
import { Separator } from "./ui/separator";
import { formatCurrency } from "../lib/utils";
import { toast } from "sonner";
import { useData } from "../lib/dataContext";

export function QuotationsModule() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedRFQ, setSelectedRFQ] = useState<string | null>(null);
  const { updateQuotation } = useData();

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'accepted': return 'default';
      case 'pending': return 'secondary';
      case 'rejected': return 'destructive';
      case 'expired': return 'outline';
      default: return 'secondary';
    }
  };

  const filteredQuotations = mockQuotations.filter((quote) => {
    const matchesSearch = 
      quote.rfqNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      quote.supplierName?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || quote.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Group quotations by RFQ number for comparison view
  const rfqGroups = mockQuotations.reduce((acc, quote) => {
    if (!acc[quote.rfqNumber]) {
      acc[quote.rfqNumber] = [];
    }
    acc[quote.rfqNumber].push(quote);
    return acc;
  }, {} as Record<string, Quotation[]>);

  if (selectedRFQ && rfqGroups[selectedRFQ]) {
    const quotations = rfqGroups[selectedRFQ];
    const sortedQuotations = [...quotations].sort((a, b) => a.totalPrice - b.totalPrice);
    
    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => setSelectedRFQ(null)}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h2>RFQ Comparison: {selectedRFQ}</h2>
            <p className="text-muted-foreground">Compare quotations from {quotations.length} suppliers</p>
          </div>
        </div>

        {/* Comparison Table */}
        <Card>
          <CardHeader>
            <CardTitle>Supplier Quotations</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {sortedQuotations.map((quote, index) => (
                <div key={quote.quotationId} className="space-y-4">
                  <div className="flex items-start justify-between p-4 border rounded-lg bg-muted/50">
                    <div className="flex-1 space-y-3">
                      <div className="flex items-center gap-3">
                        <h4>{quote.supplierName}</h4>
                        <Badge variant={getStatusBadgeVariant(quote.status)}>
                          {quote.status}
                        </Badge>
                        {index === 0 && quote.status === 'pending' && (
                          <Badge variant="outline">Lowest Price</Badge>
                        )}
                      </div>
                      
                      <div className="grid gap-4 md:grid-cols-4">
                        <div>
                          <p className="text-muted-foreground">Total Price</p>
                          <p className="text-xl">{formatCurrency(quote.totalPrice)}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Delivery Timeline</p>
                          <p>{quote.deliveryTimeline}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Valid Until</p>
                          <p>{new Date(quote.validityDate).toLocaleDateString()}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Submitted</p>
                          <p>{new Date(quote.submittedOn).toLocaleDateString()}</p>
                        </div>
                      </div>

                      {/* Items */}
                      <div className="mt-4">
                        <p className="mb-2">Items</p>
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Product</TableHead>
                              <TableHead>Quantity</TableHead>
                              <TableHead>Unit Price</TableHead>
                              <TableHead>Total Price</TableHead>
                              <TableHead>Warranty</TableHead>
                              <TableHead>Notes</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {quote.items.map((item) => (
                              <TableRow key={item.quotationItemId}>
                                <TableCell>{item.productName}</TableCell>
                                <TableCell>{item.quantity}</TableCell>
                                <TableCell>{formatCurrency(item.unitPrice)}</TableCell>
                                <TableCell>{formatCurrency(item.totalPrice)}</TableCell>
                                <TableCell className="text-muted-foreground">{item.warranty || 'N/A'}</TableCell>
                                <TableCell className="text-muted-foreground">{item.notes || '-'}</TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    </div>
                    
                    {quote.status === 'pending' && (
                      <div className="flex flex-col gap-2 ml-4">
                        <Button size="sm" onClick={() => {
                          updateQuotation(quote.quotationId, {
                            ...quote,
                            status: 'accepted',
                          });
                          toast.success(`Quotation from ${quote.supplierName} accepted`);
                        }}>
                          <CheckCircle className="mr-2 h-4 w-4" />
                          Accept
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => {
                          updateQuotation(quote.quotationId, {
                            ...quote,
                            status: 'rejected',
                          });
                          toast.success(`Quotation from ${quote.supplierName} rejected`);
                        }}>
                          <XCircle className="mr-2 h-4 w-4" />
                          Reject
                        </Button>
                      </div>
                    )}
                  </div>
                  {index < sortedQuotations.length - 1 && <Separator />}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const pendingCount = mockQuotations.filter(q => q.status === 'pending').length;
  const acceptedCount = mockQuotations.filter(q => q.status === 'accepted').length;
  const totalRFQs = Object.keys(rfqGroups).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2>Quotations & RFQs</h2>
        <p className="text-muted-foreground">Manage requests for quotation and supplier responses</p>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-1">
              <p className="text-muted-foreground">Total RFQs</p>
              <div className="text-2xl">{totalRFQs}</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-1">
              <p className="text-muted-foreground">Pending Quotations</p>
              <div className="flex items-center gap-2">
                <div className="text-2xl">{pendingCount}</div>
                <Clock className="h-5 w-5 text-amber-500" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-1">
              <p className="text-muted-foreground">Accepted</p>
              <div className="flex items-center gap-2">
                <div className="text-2xl">{acceptedCount}</div>
                <CheckCircle className="h-5 w-5 text-green-500" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="space-y-1">
              <p className="text-muted-foreground">Avg. Response Time</p>
              <div className="text-2xl">2.5 days</div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="all">
        <TabsList>
          <TabsTrigger value="all">All Quotations</TabsTrigger>
          <TabsTrigger value="rfqs">By RFQ</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4">
          {/* Filters */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col gap-4 md:flex-row">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Search quotations..."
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
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="accepted">Accepted</SelectItem>
                    <SelectItem value="rejected">Rejected</SelectItem>
                    <SelectItem value="expired">Expired</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Quotations Table */}
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>RFQ Number</TableHead>
                    <TableHead>Supplier</TableHead>
                    <TableHead>Total Price</TableHead>
                    <TableHead>Delivery Timeline</TableHead>
                    <TableHead>Valid Until</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Submitted</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredQuotations.map((quote) => (
                    <TableRow key={quote.quotationId}>
                      <TableCell>{quote.rfqNumber}</TableCell>
                      <TableCell>{quote.supplierName}</TableCell>
                      <TableCell>{formatCurrency(quote.totalPrice)}</TableCell>
                      <TableCell>{quote.deliveryTimeline}</TableCell>
                      <TableCell>{new Date(quote.validityDate).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <Badge variant={getStatusBadgeVariant(quote.status)}>
                          {quote.status}
                        </Badge>
                      </TableCell>
                      <TableCell>{new Date(quote.submittedOn).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setSelectedRFQ(quote.rfqNumber)}
                        >
                          Compare
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="rfqs" className="space-y-4">
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>RFQ Number</TableHead>
                    <TableHead>Quotations Received</TableHead>
                    <TableHead>Price Range</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {Object.entries(rfqGroups).map(([rfqNumber, quotes]) => {
                    const prices = quotes.map(q => q.totalPrice);
                    const minPrice = Math.min(...prices);
                    const maxPrice = Math.max(...prices);
                    const hasAccepted = quotes.some(q => q.status === 'accepted');
                    const allPending = quotes.every(q => q.status === 'pending');

                    return (
                      <TableRow key={rfqNumber}>
                        <TableCell>{rfqNumber}</TableCell>
                        <TableCell>{quotes.length} suppliers</TableCell>
                        <TableCell>
                          {formatCurrency(minPrice)} - {formatCurrency(maxPrice)}
                        </TableCell>
                        <TableCell>
                          <Badge variant={hasAccepted ? 'default' : allPending ? 'secondary' : 'outline'}>
                            {hasAccepted ? 'Accepted' : allPending ? 'Pending' : 'In Review'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setSelectedRFQ(rfqNumber)}
                          >
                            Compare {quotes.length} Quotations
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
