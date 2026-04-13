import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { toast } from "sonner";
import { useData } from "../lib/dataContext";
import { mockReorderRequests, mockProducts, LowStockProduct } from "../lib/mockData";
import { ArrowLeft } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";

interface CreateReorderRequestFormProps {
  onBack: () => void;
  onComplete: () => void;
  preselectedProduct?: LowStockProduct;
}

export function CreateReorderRequestForm({ onBack, onComplete, preselectedProduct }: CreateReorderRequestFormProps) {
  const [formData, setFormData] = useState({
    productId: "",
    quantity: "",
    priority: "",
    justification: "",
  });
  const { addReorderRequest } = useData();

  useEffect(() => {
    if (preselectedProduct) {
      setFormData({
        productId: preselectedProduct.productId.toString(),
        quantity: preselectedProduct.recommendedOrderQty.toString(),
        priority: "high",
        justification: `Low stock alert: Current stock (${preselectedProduct.currentStock}) is below threshold (${preselectedProduct.threshold})`,
      });
    }
  }, [preselectedProduct]);

  const handleSubmit = () => {
    if (!formData.productId || !formData.quantity || !formData.priority) {
      toast.error("Please fill in all required fields");
      return;
    }
    const product = mockProducts.find(p => p.productId.toString() === formData.productId);
    if (product) {
      addReorderRequest({
        requestId: Math.max(...mockReorderRequests.map(r => r.requestId)) + 1,
        productId: parseInt(formData.productId),
        productName: product.productName,
        sku: product.sku,
        currentStock: 0,
        reorderLevel: product.reorderLevel || 20,
        quantityRequested: parseInt(formData.quantity),
        priority: formData.priority as 'low' | 'medium' | 'high' | 'urgent',
        requestedBy: "David Miller",
        requestDate: new Date().toISOString(),
        status: 'pending',
        justification: formData.justification,
      });
      toast.success("Reorder request created successfully");
      onComplete();
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h2>Create Reorder Request</h2>
          <p className="text-muted-foreground">Submit a new reorder request for inventory replenishment</p>
        </div>
      </div>

      {/* Form Card */}
      <Card>
        <CardHeader>
          <CardTitle>Request Details</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6">
            <div className="space-y-2">
              <Label htmlFor="product">Product *</Label>
              <Select value={formData.productId} onValueChange={(value) => setFormData({ ...formData, productId: value })}>
                <SelectTrigger id="product">
                  <SelectValue placeholder="Select product" />
                </SelectTrigger>
                <SelectContent>
                  {mockProducts.map((product) => (
                    <SelectItem key={product.productId} value={product.productId.toString()}>
                      {product.productName} ({product.sku})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="quantity">Quantity Needed *</Label>
              <Input 
                id="quantity" 
                type="number" 
                placeholder="Enter quantity"
                value={formData.quantity}
                onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="priority">Priority *</Label>
              <Select value={formData.priority} onValueChange={(value) => setFormData({ ...formData, priority: value })}>
                <SelectTrigger id="priority">
                  <SelectValue placeholder="Select priority" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="urgent">Urgent</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="justification">Justification</Label>
              <Textarea
                id="justification"
                placeholder="Explain why this reorder is needed..."
                value={formData.justification}
                onChange={(e) => setFormData({ ...formData, justification: e.target.value })}
                rows={4}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex gap-3 justify-end">
        <Button variant="outline" onClick={onBack}>
          Cancel
        </Button>
        <Button onClick={handleSubmit}>
          Submit Request
        </Button>
      </div>
    </div>
  );
}
