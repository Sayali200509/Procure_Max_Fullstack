import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { useData } from "../lib/dataContext";
import { Invoice } from "../lib/mockData";
import { ArrowLeft } from "lucide-react";
import { formatCurrency } from "../lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";

interface RecordPaymentFormProps {
  invoice: Invoice;
  onBack: () => void;
  onComplete: () => void;
}

export function RecordPaymentForm({ invoice, onBack, onComplete }: RecordPaymentFormProps) {
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().split('T')[0]);
  const [paymentMethod, setPaymentMethod] = useState("");
  const [reference, setReference] = useState("");
  const [notes, setNotes] = useState("");
  
  const { recordPayment } = useData();

  const handleSubmit = () => {
    const paymentNotes = notes || `Payment recorded via ${paymentMethod || 'system'}${reference ? ` - Ref: ${reference}` : ''}`;
    recordPayment(invoice.invoiceId, paymentDate, paymentNotes);
    onComplete();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h2>Record Payment</h2>
          <p className="text-muted-foreground">Record payment for invoice {invoice.invoiceNumber}</p>
        </div>
      </div>

      {/* Invoice Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Invoice Details</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <p className="text-muted-foreground mb-1">Invoice Number</p>
              <p>{invoice.invoiceNumber}</p>
            </div>
            <div>
              <p className="text-muted-foreground mb-1">Supplier</p>
              <p>{invoice.supplierName}</p>
            </div>
            <div>
              <p className="text-muted-foreground mb-1">Amount Due</p>
              <div className="text-2xl">{formatCurrency(invoice.amount)}</div>
            </div>
            <div>
              <p className="text-muted-foreground mb-1">Due Date</p>
              <p>{new Date(invoice.dueDate).toLocaleDateString()}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Payment Form */}
      <Card>
        <CardHeader>
          <CardTitle>Payment Information</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6">
            <div className="space-y-2">
              <Label htmlFor="payment-date">Payment Date *</Label>
              <Input 
                id="payment-date" 
                type="date" 
                value={paymentDate}
                onChange={(e) => setPaymentDate(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="payment-method">Payment Method *</Label>
              <Select value={paymentMethod} onValueChange={setPaymentMethod}>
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
              <Input 
                id="reference" 
                placeholder="Transaction reference"
                value={reference}
                onChange={(e) => setReference(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="notes">Notes</Label>
              <Textarea
                id="notes"
                placeholder="Additional notes about this payment..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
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
          Confirm Payment
        </Button>
      </div>
    </div>
  );
}
