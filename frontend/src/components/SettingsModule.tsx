import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Switch } from "./ui/switch";
import { Separator } from "./ui/separator";
import { toast } from "sonner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "./ui/tabs";
import { User, Bell, Lock, Database, Palette, Globe, Users } from "lucide-react";
import { UserManagement } from "./UserManagement";
import { useRole } from "../lib/roleContext";

export function SettingsModule() {
  const { hasPermission } = useRole();
  const [companyName, setCompanyName] = useState("ACME Corporation");
  const [email, setEmail] = useState("admin@acme.com");
  const [timezone, setTimezone] = useState("Asia/Kolkata");
  const [currency, setCurrency] = useState("INR");
  const [language, setLanguage] = useState("en");
  
  // Notification preferences
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [purchaseOrderAlerts, setPurchaseOrderAlerts] = useState(true);
  const [lowStockAlerts, setLowStockAlerts] = useState(true);
  const [budgetAlerts, setBudgetAlerts] = useState(true);
  const [invoiceReminders, setInvoiceReminders] = useState(true);
  
  // Approval settings
  const [approvalThreshold, setApprovalThreshold] = useState("100000");
  const [autoApproveBelow, setAutoApproveBelow] = useState("10000");
  
  // Security settings
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  
  // Store saved values to check if changes were made
  const [savedProfile, setSavedProfile] = useState({
    companyName: "ACME Corporation",
    email: "admin@acme.com",
    timezone: "Asia/Kolkata",
    currency: "INR",
    language: "en"
  });
  
  const [savedNotifications, setSavedNotifications] = useState({
    emailNotifications: true,
    purchaseOrderAlerts: true,
    lowStockAlerts: true,
    budgetAlerts: true,
    invoiceReminders: true
  });
  
  const [savedApprovals, setSavedApprovals] = useState({
    approvalThreshold: "100000",
    autoApproveBelow: "10000"
  });
  
  const validatePassword = (password: string): { valid: boolean; errors: string[] } => {
    const errors: string[] = [];
    if (password.length < 8) errors.push("At least 8 characters");
    if (!/[A-Z]/.test(password)) errors.push("At least one uppercase letter");
    if (!/[0-9]/.test(password)) errors.push("At least one number");
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) errors.push("At least one special character");
    return { valid: errors.length === 0, errors };
  };
  
  const handleSaveProfile = () => {
    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      toast.error("Please enter a valid email address");
      return;
    }
    
    // Save the profile settings
    setSavedProfile({ companyName, email, timezone, currency, language });
    toast.success("Profile settings saved successfully");
  };
  
  const handleSaveNotifications = () => {
    // Save notification preferences
    setSavedNotifications({
      emailNotifications,
      purchaseOrderAlerts,
      lowStockAlerts,
      budgetAlerts,
      invoiceReminders
    });
    toast.success("Notification preferences updated");
  };
  
  const handleSaveApprovals = () => {
    // Validate approval thresholds
    const threshold = parseInt(approvalThreshold);
    const autoApprove = parseInt(autoApproveBelow);
    
    if (isNaN(threshold) || threshold <= 0) {
      toast.error("Please enter a valid approval threshold");
      return;
    }
    
    if (isNaN(autoApprove) || autoApprove <= 0) {
      toast.error("Please enter a valid auto-approve threshold");
      return;
    }
    
    if (autoApprove >= threshold) {
      toast.error("Auto-approve threshold must be less than approval threshold");
      return;
    }
    
    // Save approval settings
    setSavedApprovals({ approvalThreshold, autoApproveBelow });
    toast.success("Approval settings updated");
  };
  
  const handleUpdatePassword = () => {
    // Validate all fields are filled
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error("Please fill in all password fields");
      return;
    }
    
    // Validate new password matches confirm password
    if (newPassword !== confirmPassword) {
      toast.error("New password and confirmation do not match");
      return;
    }
    
    // Validate new password requirements
    const validation = validatePassword(newPassword);
    if (!validation.valid) {
      toast.error("Password does not meet requirements: " + validation.errors.join(", "));
      return;
    }
    
    // In a real app, verify current password here
    // For now, simulate successful password update
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    toast.success("Password updated successfully");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2>Settings</h2>
        <p className="text-muted-foreground">Manage your application preferences and configurations</p>
      </div>

      <Tabs defaultValue={hasPermission('canManageUsers') ? "users" : "profile"} className="space-y-4">
        <TabsList>
          {hasPermission('canManageUsers') && (
            <TabsTrigger value="users" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              Users
            </TabsTrigger>
          )}
          <TabsTrigger value="profile" className="flex items-center gap-2">
            <User className="h-4 w-4" />
            Profile
          </TabsTrigger>
          <TabsTrigger value="notifications" className="flex items-center gap-2">
            <Bell className="h-4 w-4" />
            Notifications
          </TabsTrigger>
          <TabsTrigger value="approvals" className="flex items-center gap-2">
            <Database className="h-4 w-4" />
            Approvals
          </TabsTrigger>
          <TabsTrigger value="security" className="flex items-center gap-2">
            <Lock className="h-4 w-4" />
            Security
          </TabsTrigger>
          <TabsTrigger value="appearance" className="flex items-center gap-2">
            <Palette className="h-4 w-4" />
            Appearance
          </TabsTrigger>
        </TabsList>

        {/* User Management - IT Admin Only */}
        {hasPermission('canManageUsers') && (
          <TabsContent value="users">
            <UserManagement />
          </TabsContent>
        )}

        {/* Profile Settings */}
        <TabsContent value="profile" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Company Information</CardTitle>
              <CardDescription>Update your company details and contact information</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="company-name">Company Name</Label>
                <Input
                  id="company-name"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              
              <Separator />
              
              <div className="space-y-2">
                <Label htmlFor="timezone">Timezone</Label>
                <Select value={timezone} onValueChange={setTimezone}>
                  <SelectTrigger id="timezone">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Asia/Kolkata">Asia/Kolkata (IST)</SelectItem>
                    <SelectItem value="America/New_York">America/New York (EST)</SelectItem>
                    <SelectItem value="Europe/London">Europe/London (GMT)</SelectItem>
                    <SelectItem value="Asia/Tokyo">Asia/Tokyo (JST)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="currency">Default Currency</Label>
                <Select value={currency} onValueChange={setCurrency}>
                  <SelectTrigger id="currency">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="INR">Indian Rupee (₹)</SelectItem>
                    <SelectItem value="USD">US Dollar ($)</SelectItem>
                    <SelectItem value="EUR">Euro (€)</SelectItem>
                    <SelectItem value="GBP">British Pound (£)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="language">Language</Label>
                <Select value={language} onValueChange={setLanguage}>
                  <SelectTrigger id="language">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="en">English</SelectItem>
                    <SelectItem value="hi">Hindi</SelectItem>
                    <SelectItem value="es">Spanish</SelectItem>
                    <SelectItem value="fr">French</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <Button onClick={handleSaveProfile}>Save Changes</Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notifications Settings */}
        <TabsContent value="notifications" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Notification Preferences</CardTitle>
              <CardDescription>Manage how you receive alerts and updates</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="email-notifications">Email Notifications</Label>
                  <p className="text-muted-foreground">Receive email updates for important events</p>
                </div>
                <Switch
                  id="email-notifications"
                  checked={emailNotifications}
                  onCheckedChange={setEmailNotifications}
                />
              </div>
              
              <Separator />
              
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="po-alerts">Purchase Order Alerts</Label>
                  <p className="text-muted-foreground">Get notified about PO approvals and status changes</p>
                </div>
                <Switch
                  id="po-alerts"
                  checked={purchaseOrderAlerts}
                  onCheckedChange={setPurchaseOrderAlerts}
                />
              </div>
              
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="low-stock-alerts">Low Stock Alerts</Label>
                  <p className="text-muted-foreground">Receive notifications when inventory is low</p>
                </div>
                <Switch
                  id="low-stock-alerts"
                  checked={lowStockAlerts}
                  onCheckedChange={setLowStockAlerts}
                />
              </div>
              
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="budget-alerts">Budget Alerts</Label>
                  <p className="text-muted-foreground">Get notified when budgets exceed thresholds</p>
                </div>
                <Switch
                  id="budget-alerts"
                  checked={budgetAlerts}
                  onCheckedChange={setBudgetAlerts}
                />
              </div>
              
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="invoice-reminders">Invoice Reminders</Label>
                  <p className="text-muted-foreground">Reminders for pending and overdue invoices</p>
                </div>
                <Switch
                  id="invoice-reminders"
                  checked={invoiceReminders}
                  onCheckedChange={setInvoiceReminders}
                />
              </div>
              
              <Button onClick={handleSaveNotifications}>Save Preferences</Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Approvals Settings */}
        <TabsContent value="approvals" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Approval Workflow Settings</CardTitle>
              <CardDescription>Configure approval thresholds and automation rules</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="approval-threshold">Manual Approval Threshold (₹)</Label>
                <Input
                  id="approval-threshold"
                  type="number"
                  value={approvalThreshold}
                  onChange={(e) => setApprovalThreshold(e.target.value)}
                />
                <p className="text-muted-foreground">Purchase orders above this amount require manual approval</p>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="auto-approve">Auto-Approve Below (₹)</Label>
                <Input
                  id="auto-approve"
                  type="number"
                  value={autoApproveBelow}
                  onChange={(e) => setAutoApproveBelow(e.target.value)}
                />
                <p className="text-muted-foreground">Purchase orders below this amount are automatically approved</p>
              </div>
              
              <Separator />
              
              <div className="p-4 bg-muted rounded-lg">
                <h4 className="mb-2">Current Approval Rules</h4>
                <ul className="space-y-2 text-muted-foreground">
                  <li>• Orders under ₹{parseInt(autoApproveBelow).toLocaleString()}: Auto-approved</li>
                  <li>• Orders ₹{parseInt(autoApproveBelow).toLocaleString()} - ₹{parseInt(approvalThreshold).toLocaleString()}: Manager approval required</li>
                  <li>• Orders over ₹{parseInt(approvalThreshold).toLocaleString()}: Director approval required</li>
                </ul>
              </div>
              
              <Button onClick={handleSaveApprovals}>Update Settings</Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security Settings */}
        <TabsContent value="security" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Security & Access</CardTitle>
              <CardDescription>Manage password and security settings</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="current-password">Current Password</Label>
                <Input 
                  id="current-password" 
                  type="password" 
                  placeholder="Enter current password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="new-password">New Password</Label>
                <Input 
                  id="new-password" 
                  type="password" 
                  placeholder="Enter new password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="confirm-password">Confirm New Password</Label>
                <Input 
                  id="confirm-password" 
                  type="password" 
                  placeholder="Confirm new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
              
              <Separator />
              
              <div className="p-4 bg-muted rounded-lg">
                <h4 className="mb-2">Password Requirements</h4>
                <ul className="space-y-1 text-muted-foreground">
                  <li>• Minimum 8 characters</li>
                  <li>• At least one uppercase letter</li>
                  <li>• At least one number</li>
                  <li>• At least one special character</li>
                </ul>
              </div>
              
              <Button onClick={handleUpdatePassword}>Update Password</Button>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>Two-Factor Authentication</CardTitle>
              <CardDescription>Add an extra layer of security to your account</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Enable 2FA</Label>
                  <p className="text-muted-foreground">Require authentication code for login</p>
                </div>
                <Switch />
              </div>
              <Button variant="outline">Configure 2FA</Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Appearance Settings */}
        <TabsContent value="appearance" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Appearance & Display</CardTitle>
              <CardDescription>Customize how the application looks</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Theme</Label>
                <Select defaultValue="light">
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="light">Light</SelectItem>
                    <SelectItem value="dark">Dark</SelectItem>
                    <SelectItem value="system">System</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label>Sidebar Position</Label>
                <Select defaultValue="left">
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="left">Left</SelectItem>
                    <SelectItem value="right">Right</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Compact Mode</Label>
                  <p className="text-muted-foreground">Reduce spacing and padding</p>
                </div>
                <Switch />
              </div>
              
              <Button onClick={() => toast.success("Appearance settings saved")}>Save Changes</Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
