import { useData } from "../lib/dataContext";
import type { PurchaseOrder } from "../lib/mockData";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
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
import { ArrowLeft, Plus, Trash2, CheckCircle } from "lucide-react";
import { Separator } from "./ui/separator";

interface POItem {
  id: string;
  productId: number;
  productName: string;
  sku: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

interface CreatePurchaseOrderFormProps {
  onBack: () => void;
  onComplete: () => void;
}

export function CreatePurchaseOrderForm({ onBack, onComplete }: CreatePurchaseOrderFormProps) {
  const { products, suppliers, addPurchaseOrder } = useData();
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedSupplier, setSelectedSupplier] = useState("");
  const [requestedBy, setRequestedBy] = useState("David Miller");
  const [deliveryDate, setDeliveryDate] = useState("");
  const [priority, setPriority] = useState("medium");
  const [items, setItems] = useState<POItem[]>([]);
  const [selectedProduct, setSelectedProduct] = useState("");
  const [quantity, setQuantity] = useState("1");

  const totalAmount = items.reduce((sum, item) => sum + item.lineTotal, 0);

  const handleAddItem = () => {
    const product = products.find(p => p.productId.toString() === selectedProduct);
    if (!product || !quantity) return;

    const qty = parseInt(quantity);
    const newItem: POItem = {
      id: `${product.productId}-${Date.now()}`,
      productId: product.productId,
      productName: product.productName,
      sku: product.sku,
      quantity: qty,
      unitPrice: product.unitPrice,
      lineTotal: qty * product.unitPrice,
    };

    setItems([...items, newItem]);
    setSelectedProduct("");
    setQuantity("1");
  };

  const handleRemoveItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const handleSubmit = () => {
    // Totals, IDs and approval records are produced by the server.
    addPurchaseOrder({
      supplierId: Number(selectedSupplier),
      requestedBy,
      deliveryDate,
      priority: priority as PurchaseOrder['priority'],
      items: items.map(i => ({ productId: i.productId, quantity: i.quantity, unitPrice: i.unitPrice })) as PurchaseOrder['items'],
    });
    onComplete();
  };

  const canProceedToStep2 = selectedSupplier && requestedBy && deliveryDate && priority;
  const canProceedToStep3 = items.length > 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex-1">
          <h2>Create Purchase Order</h2>
          <p className="text-muted-foreground">Step {currentStep} of 3</p>
        </div>
        <div className="flex gap-2">
          <Badge variant={currentStep >= 1 ? "default" : "outline"}>
            {currentStep > 1 ? <CheckCircle className="mr-1 h-3 w-3" /> : null}
            Details
          </Badge>
          <Badge variant={currentStep >= 2 ? "default" : "outline"}>
            {currentStep > 2 ? <CheckCircle className="mr-1 h-3 w-3" /> : null}
            Items
          </Badge>
          <Badge variant={currentStep >= 3 ? "default" : "outline"}>Review</Badge>
        </div>
      </div>

      {/* Step 1: Supplier & Details */}
      {currentStep === 1 && (
        <Card>
          <CardHeader>
            <CardTitle>Purchase Order Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="supplier">Supplier *</Label>
                <Select value={selectedSupplier} onValueChange={setSelectedSupplier}>
                  <SelectTrigger id="supplier">
                    <SelectValue placeholder="Select supplier" />
                  </SelectTrigger>
                  <SelectContent>
                    {suppliers
                      .filter(s => s.active)
                      .map((supplier) => (
                        <SelectItem key={supplier.supplierId} value={supplier.supplierId.toString()}>
                          {supplier.supplierName}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="requested-by">Requested By *</Label>
                <Input
                  id="requested-by"
                  value={requestedBy}
                  onChange={(e) => setRequestedBy(e.target.value)}
                  placeholder="Enter your name"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="delivery-date">Delivery Date *</Label>
                <Input
                  id="delivery-date"
                  type="date"
                  value={deliveryDate}
                  onChange={(e) => setDeliveryDate(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="priority">Priority *</Label>
                <Select value={priority} onValueChange={setPriority}>
                  <SelectTrigger id="priority">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="urgent">Urgent</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Notes (Optional)</Label>
              <Textarea
                id="notes"
                placeholder="Add any additional notes or requirements..."
                rows={3}
              />
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button variant="outline" onClick={onBack}>Cancel</Button>
              <Button onClick={() => setCurrentStep(2)} disabled={!canProceedToStep2}>
                Next: Add Items
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 2: Add Items */}
      {currentStep === 2 && (
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Add Items to Purchase Order</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-3">
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="product">Product</Label>
                  <Select value={selectedProduct} onValueChange={setSelectedProduct}>
                    <SelectTrigger id="product">
                      <SelectValue placeholder="Select product" />
                    </SelectTrigger>
                    <SelectContent>
                      {products
                        .filter(p => p.active)
                        .map((product) => (
                          <SelectItem key={product.productId} value={product.productId.toString()}>
                            {product.productName} ({product.sku}) - ₹{product.unitPrice.toLocaleString()}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="quantity">Quantity</Label>
                  <div className="flex gap-2">
                    <Input
                      id="quantity"
                      type="number"
                      min="1"
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                    />
                    <Button onClick={handleAddItem} disabled={!selectedProduct} className="whitespace-nowrap">
                      <Plus className="h-4 w-4 mr-1" />
                      Add Item
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {items.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Order Items ({items.length})</CardTitle>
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
                      <TableHead></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {items.map((item, index) => (
                      <TableRow key={item.id}>
                        <TableCell>{item.productName}</TableCell>
                        <TableCell className="text-muted-foreground">{item.sku}</TableCell>
                        <TableCell className="text-right">{item.quantity}</TableCell>
                        <TableCell className="text-right">₹{item.unitPrice.toLocaleString()}</TableCell>
                        <TableCell className="text-right">₹{item.lineTotal.toLocaleString()}</TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleRemoveItem(index)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                    <TableRow>
                      <TableCell colSpan={4} className="text-right">Total</TableCell>
                      <TableCell className="text-right">₹{totalAmount.toLocaleString()}</TableCell>
                      <TableCell></TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          )}

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setCurrentStep(1)}>Back</Button>
            <Button onClick={() => setCurrentStep(3)} disabled={!canProceedToStep3}>
              Next: Review
            </Button>
          </div>
        </div>
      )}

      {/* Step 3: Review & Submit */}
      {currentStep === 3 && (
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Review Purchase Order</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Order Details */}
              <div>
                <h4 className="mb-3">Order Details</h4>
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <p className="text-muted-foreground mb-1">Supplier</p>
                    <p>{suppliers.find(s => s.supplierId.toString() === selectedSupplier)?.supplierName}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground mb-1">Requested By</p>
                    <p>{requestedBy}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground mb-1">Delivery Date</p>
                    <p>{new Date(deliveryDate).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground mb-1">Priority</p>
                    <Badge>{priority}</Badge>
                  </div>
                </div>
              </div>

              <Separator />

              {/* Items */}
              <div>
                <h4 className="mb-3">Order Items</h4>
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
                    {items.map((item, index) => (
                      <TableRow key={item.id}>
                        <TableCell>{item.productName}</TableCell>
                        <TableCell className="text-muted-foreground">{item.sku}</TableCell>
                        <TableCell className="text-right">{item.quantity}</TableCell>
                        <TableCell className="text-right">₹{item.unitPrice.toLocaleString()}</TableCell>
                        <TableCell className="text-right">₹{item.lineTotal.toLocaleString()}</TableCell>
                      </TableRow>
                    ))}
                    <TableRow>
                      <TableCell colSpan={4} className="text-right">Total Amount</TableCell>
                      <TableCell className="text-right text-xl">₹{totalAmount.toLocaleString()}</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </div>

              <Separator />

              {/* Approval Info */}
              <div className="p-4 bg-muted rounded-lg">
                <p className="mb-2">Approval Required</p>
                <p className="text-muted-foreground">
                  This purchase order will be submitted for manager approval before being sent to the supplier.
                </p>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setCurrentStep(2)}>Back</Button>
            <Button onClick={handleSubmit}>
              Submit Purchase Order
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
