import { useData } from "../lib/dataContext";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { formatCurrency } from "../lib/utils";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./ui/table";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "./ui/tabs";
import { Search, Plus, Building2, Mail, Phone, MapPin, ArrowLeft } from "lucide-react";
import { Supplier } from "../lib/mockData";

interface SuppliersModuleProps {
  onAddSupplier?: () => void;
  onEditSupplier?: (supplier: Supplier) => void;
}

export function SuppliersModule({ onAddSupplier, onEditSupplier }: SuppliersModuleProps) {
  const { purchaseOrders, quotations, suppliers } = useData();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null);

  const filteredSuppliers = suppliers.filter((supplier) =>
    supplier.supplierName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    supplier.contactPerson.toLowerCase().includes(searchQuery.toLowerCase()) ||
    supplier.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (selectedSupplier) {
    const supplierPOs = purchaseOrders.filter(po => po.supplierId === selectedSupplier.supplierId);
    const supplierQuotations = quotations.filter(q => q.supplierId === selectedSupplier.supplierId);
    const totalSpend = supplierPOs
      .filter(po => po.status === 'approved' || po.status === 'completed')
      .reduce((sum, po) => sum + po.totalAmount, 0);

    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => setSelectedSupplier(null)}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <h2>{selectedSupplier.supplierName}</h2>
              <Badge variant={selectedSupplier.active ? 'success' : 'secondary'}>
                {selectedSupplier.active ? 'Active' : 'Inactive'}
              </Badge>
            </div>
            <p className="text-muted-foreground">Supplier ID: {selectedSupplier.supplierId}</p>
          </div>
          <Button variant="outline" onClick={() => {
            if (onEditSupplier) {
              onEditSupplier(selectedSupplier);
            }
          }}>Edit Supplier</Button>
        </div>

        {/* Summary Cards */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardContent className="pt-6">
              <div className="space-y-1">
                <p className="text-muted-foreground">Total Spend</p>
                <div className="text-2xl">{formatCurrency(totalSpend)}</div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="space-y-1">
                <p className="text-muted-foreground">Purchase Orders</p>
                <div className="text-2xl">{supplierPOs.length}</div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="space-y-1">
                <p className="text-muted-foreground">Quotations</p>
                <div className="text-2xl">{supplierQuotations.length}</div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="details">
          <TabsList>
            <TabsTrigger value="details">Details</TabsTrigger>
            <TabsTrigger value="orders">Purchase Orders</TabsTrigger>
            <TabsTrigger value="quotations">Quotations</TabsTrigger>
          </TabsList>

          <TabsContent value="details" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Contact Information</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-6 md:grid-cols-2">
                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <Building2 className="h-5 w-5 text-muted-foreground mt-0.5" />
                      <div className="space-y-1">
                        <p className="text-muted-foreground">Contact Person</p>
                        <p>{selectedSupplier.contactPerson}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Mail className="h-5 w-5 text-muted-foreground mt-0.5" />
                      <div className="space-y-1">
                        <p className="text-muted-foreground">Email</p>
                        <p>{selectedSupplier.email}</p>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <Phone className="h-5 w-5 text-muted-foreground mt-0.5" />
                      <div className="space-y-1">
                        <p className="text-muted-foreground">Phone</p>
                        <p>{selectedSupplier.phone}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <MapPin className="h-5 w-5 text-muted-foreground mt-0.5" />
                      <div className="space-y-1">
                        <p className="text-muted-foreground">Address</p>
                        <p>{selectedSupplier.address}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="orders">
            <Card>
              <CardHeader>
                <CardTitle>Purchase Orders</CardTitle>
              </CardHeader>
              <CardContent>
                {supplierPOs.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    No purchase orders found
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>PO Number</TableHead>
                        <TableHead>Order Date</TableHead>
                        <TableHead>Delivery Date</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Amount</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {supplierPOs.map((po) => (
                        <TableRow key={po.orderId}>
                          <TableCell>PO-{po.orderId}</TableCell>
                          <TableCell>{new Date(po.orderDate).toLocaleDateString()}</TableCell>
                          <TableCell>{new Date(po.deliveryDate).toLocaleDateString()}</TableCell>
                          <TableCell>
                            <Badge>{po.status}</Badge>
                          </TableCell>
                          <TableCell className="text-right">{formatCurrency(po.totalAmount)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="quotations">
            <Card>
              <CardHeader>
                <CardTitle>Quotations</CardTitle>
              </CardHeader>
              <CardContent>
                {supplierQuotations.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    No quotations found
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>RFQ Number</TableHead>
                        <TableHead>Submitted</TableHead>
                        <TableHead>Delivery Timeline</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Total Price</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {supplierQuotations.map((quote) => (
                        <TableRow key={quote.quotationId}>
                          <TableCell>{quote.rfqNumber}</TableCell>
                          <TableCell>{new Date(quote.submittedOn).toLocaleDateString()}</TableCell>
                          <TableCell>{quote.deliveryTimeline}</TableCell>
                          <TableCell>
                            <Badge>{quote.status}</Badge>
                          </TableCell>
                          <TableCell className="text-right">{formatCurrency(quote.totalPrice)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h2>Suppliers</h2>
          <p className="text-muted-foreground">Manage supplier directory and relationships • {suppliers.length} total</p>
        </div>
        <Button onClick={onAddSupplier}>
          <Plus className="mr-2 h-4 w-4" />
          Add Supplier
        </Button>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search suppliers..."
              className="pl-9"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Suppliers Table */}
      <Card>
        <CardContent className="p-0">
          {suppliers.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Building2 className="h-12 w-12 mx-auto mb-3 opacity-30" />
              <p className="text-lg mb-2">No suppliers found</p>
              <p className="text-sm">Add your first supplier to get started</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Supplier Name</TableHead>
                  <TableHead>Contact Person</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredSuppliers.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                      No suppliers match your search
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredSuppliers.map((supplier) => (
                    <TableRow key={supplier.supplierId}>
                      <TableCell>{supplier.supplierName}</TableCell>
                      <TableCell>{supplier.contactPerson}</TableCell>
                      <TableCell>{supplier.email}</TableCell>
                      <TableCell>{supplier.phone || 'N/A'}</TableCell>
                      <TableCell>
                        <Badge variant={supplier.active ? 'success' : 'secondary'}>
                          {supplier.active ? 'Active' : 'Inactive'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setSelectedSupplier(supplier)}
                        >
                          View Details
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
