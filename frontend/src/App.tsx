import { useState, useEffect } from "react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarInset,
  SidebarTrigger,
} from "./components/ui/sidebar";
import {
  LayoutDashboard,
  ShoppingCart,
  Building2,
  Package,
  RotateCcw,
  FileText as FileQuote,
  Receipt,
  PieChart,
  Settings,
  Bell,
  Search,
  User,
  Sparkles,
} from "lucide-react";
import { ProcureMaxLogo } from "./components/ProcureMaxLogo";
import { DashboardOverview } from "./components/DashboardOverview";
import { PurchaseOrdersList } from "./components/PurchaseOrdersList";
import { PurchaseOrderDetail } from "./components/PurchaseOrderDetail";
import { CreatePurchaseOrderForm } from "./components/CreatePurchaseOrderForm";
import { SuppliersModule } from "./components/SuppliersModule";
import { AddSupplierForm } from "./components/AddSupplierForm";
import { EditSupplierForm } from "./components/EditSupplierForm";
import { InventoryModule } from "./components/InventoryModule";
import { ReorderRequestsModule } from "./components/ReorderRequestsModule";
import { CreateReorderRequestForm } from "./components/CreateReorderRequestForm";
import { QuotationsModule } from "./components/QuotationsModule";
import { InvoicesModule } from "./components/InvoicesModule";
import { RecordPaymentForm } from "./components/RecordPaymentForm";
import { BudgetModule } from "./components/BudgetModule";
import { SettingsModule } from "./components/SettingsModule";
import { ProfileDialog } from "./components/ProfileDialog";
import { PreferencesDialog } from "./components/PreferencesDialog";
import { LogoutDialog } from "./components/LogoutDialog";
import { LoginScreen } from "./components/LoginScreen";
import { PurchaseOrder, Supplier, Invoice, LowStockProduct } from "./lib/mockData";
import { api, tokenStore, setUnauthorizedHandler } from "./lib/apiClient";
import { toast } from "sonner";
import { Input } from "./components/ui/input";
import { Button } from "./components/ui/button";
import { Avatar, AvatarFallback } from "./components/ui/avatar";
import { Separator } from "./components/ui/separator";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./components/ui/dropdown-menu";
import { Badge } from "./components/ui/badge";
import { DataProvider, useData } from "./lib/dataContext";
import { RoleProvider, useRole, User as UserType, roleLabels } from "./lib/roleContext";
import { AccessDenied } from "./components/AccessDenied";
import { Toaster } from "./components/ui/sonner";

type View =
  | "dashboard"
  | "purchase-orders"
  | "suppliers"
  | "inventory"
  | "reorders"
  | "quotations"
  | "invoices"
  | "budgets"
  | "settings";

function AppContent() {
  const [currentView, setCurrentView] = useState<View>("dashboard");
  const [selectedOrder, setSelectedOrder] = useState<PurchaseOrder | null>(null);
  const [showCreatePO, setShowCreatePO] = useState(false);
  const [showProfileDialog, setShowProfileDialog] = useState(false);
  const [showPreferencesDialog, setShowPreferencesDialog] = useState(false);
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);

  const { currentUser, setCurrentUser, hasPermission } = useRole();

  // Set document title and favicon
  useEffect(() => {
    document.title = "ProcureMax - Industrial Purchase Management";
    
    // Create and set favicon
    const favicon = document.querySelector("link[rel*='icon']") || document.createElement('link');
    favicon.setAttribute('rel', 'icon');
    favicon.setAttribute('type', 'image/svg+xml');
    
    // SVG favicon with ProcureMax logo
    const faviconSvg = `data:image/svg+xml,%3Csvg viewBox='0 0 64 64' xmlns='http://www.w3.org/2000/svg'%3E%3Ccircle cx='32' cy='32' r='30' stroke='%233b82f6' stroke-width='2' fill='none' opacity='0.2'/%3E%3Cg transform='translate(16, 16)'%3E%3Cpath d='M4 16 L12 24 L28 8' stroke='%233b82f6' stroke-width='3' stroke-linecap='round' stroke-linejoin='round' fill='none'/%3E%3C/g%3E%3Ccircle cx='32' cy='12' r='3' fill='%233b82f6' opacity='0.6'/%3E%3Ccircle cx='52' cy='32' r='3' fill='%233b82f6' opacity='0.6'/%3E%3Ccircle cx='32' cy='52' r='3' fill='%233b82f6' opacity='0.6'/%3E%3Ccircle cx='12' cy='32' r='3' fill='%233b82f6' opacity='0.6'/%3E%3Cline x1='32' y1='12' x2='32' y2='20' stroke='%233b82f6' stroke-width='1.5' opacity='0.3'/%3E%3Cline x1='52' y1='32' x2='44' y2='32' stroke='%233b82f6' stroke-width='1.5' opacity='0.3'/%3E%3Cline x1='32' y1='52' x2='32' y2='44' stroke='%233b82f6' stroke-width='1.5' opacity='0.3'/%3E%3Cline x1='12' y1='32' x2='20' y2='32' stroke='%233b82f6' stroke-width='1.5' opacity='0.3'/%3E%3C/svg%3E`;
    
    favicon.setAttribute('href', faviconSvg);
    document.head.appendChild(favicon);
  }, []);
  
  // Suppliers navigation state
  const [showAddSupplier, setShowAddSupplier] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
  
  // Reorder requests navigation state
  const [showCreateReorder, setShowCreateReorder] = useState(false);
  const [preselectedReorderProduct, setPreselectedReorderProduct] = useState<LowStockProduct | null>(null);
  
  // Invoices navigation state
  const [recordingPaymentInvoice, setRecordingPaymentInvoice] = useState<Invoice | null>(null);
  
  const { purchaseOrders, inventoryItems, invoices, lowStockProducts } = useData();

  // Role-specific notification counts
  const getRoleNotifications = () => {
    const notifications: { count: number; items: Array<{ type: string; message: string }> } = {
      count: 0,
      items: []
    };

    if (hasPermission('canApprovePurchaseOrders')) {
      const pending = purchaseOrders.filter(po => po.status === 'pending').length;
      if (pending > 0) {
        notifications.count += pending;
        notifications.items.push({
          type: 'Purchase Orders',
          message: `${pending} purchase order${pending !== 1 ? 's' : ''} awaiting approval`
        });
      }
    }

    if (hasPermission('canManageInventory')) {
      const lowStock = lowStockProducts.length;
      if (lowStock > 0) {
        notifications.count += lowStock;
        notifications.items.push({
          type: 'Low Stock',
          message: `${lowStock} item${lowStock !== 1 ? 's' : ''} below threshold`
        });
      }
    }

    if (hasPermission('canApprovePayments')) {
      const overdueInvoices = invoices.filter(inv => inv.status === 'overdue').length;
      if (overdueInvoices > 0) {
        notifications.count += overdueInvoices;
        notifications.items.push({
          type: 'Overdue Invoices',
          message: `${overdueInvoices} invoice${overdueInvoices !== 1 ? 's' : ''} overdue`
        });
      }
    }

    return notifications;
  };

  const notifications = getRoleNotifications();

  const handleLogout = () => {
    tokenStore.clear();
    setCurrentUser(null);
    setShowLogoutDialog(false);
  };

  const handleLogin = async (email: string, password: string) => {
    const result = await api.auth.login(email, password);
    tokenStore.set(result.token);
    setCurrentUser({
      id: result.user.id,
      name: result.user.name,
      email: result.user.email,
      role: result.user.role,
      department: result.user.department,
    });
    setCurrentView("dashboard");
  };

  // Restore the session after a page refresh, and sign out if the server rejects our token.
  const [restoringSession, setRestoringSession] = useState(!!tokenStore.get());
  useEffect(() => {
    setUnauthorizedHandler(() => {
      tokenStore.clear();
      setCurrentUser(null);
      toast.error("Your session has expired. Please sign in again.");
    });
    if (tokenStore.get()) {
      api.auth.me()
        .then(({ user }) => setCurrentUser({
          id: user.id, name: user.name, email: user.email, role: user.role, department: user.department,
        }))
        .catch(() => tokenStore.clear())
        .finally(() => setRestoringSession(false));
    }
    return () => setUnauthorizedHandler(null);
  }, []);

  if (restoringSession) {
    return <div className="flex min-h-screen items-center justify-center text-muted-foreground">Loading…</div>;
  }

  if (!currentUser) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  // Define menu items based on permissions
  const operationsItems = [
    hasPermission('canViewDashboard') && { id: "dashboard" as View, label: "Dashboard", icon: LayoutDashboard },
    hasPermission('canViewPurchaseOrders') && { id: "purchase-orders" as View, label: "Purchase Orders", icon: ShoppingCart },
    hasPermission('canViewSuppliers') && { id: "suppliers" as View, label: "Suppliers", icon: Building2 },
    hasPermission('canViewInventory') && { id: "inventory" as View, label: "Inventory", icon: Package },
    hasPermission('canViewReorders') && { id: "reorders" as View, label: "Reorder Requests", icon: RotateCcw },
  ].filter(Boolean) as Array<{ id: View; label: string; icon: any }>;

  const commercialItems = [
    hasPermission('canViewQuotations') && { id: "quotations" as View, label: "Quotations & RFQs", icon: FileQuote },
    hasPermission('canViewInvoices') && { id: "invoices" as View, label: "Invoices", icon: Receipt },
  ].filter(Boolean) as Array<{ id: View; label: string; icon: any }>;

  const insightsItems = [
    hasPermission('canViewBudgets') && { id: "budgets" as View, label: "Budget & Reports", icon: PieChart },
  ].filter(Boolean) as Array<{ id: View; label: string; icon: any }>;

  const handleSelectOrder = (order: PurchaseOrder) => {
    setSelectedOrder(order);
    setShowCreatePO(false);
  };

  const handleBackToList = () => {
    setSelectedOrder(null);
    setShowCreatePO(false);
  };

  const handleCreateNew = () => {
    setSelectedOrder(null);
    setShowCreatePO(true);
  };

  const handleFormComplete = () => {
    setShowCreatePO(false);
    setCurrentView("purchase-orders");
  };

  const renderContent = () => {
    // Purchase Orders
    if (currentView === "purchase-orders" && selectedOrder) {
      return hasPermission('canViewPurchaseOrders') ? (
        <PurchaseOrderDetail order={selectedOrder} onBack={handleBackToList} />
      ) : (
        <AccessDenied module="Purchase Order Details" onBack={handleBackToList} />
      );
    }
    if (currentView === "purchase-orders" && showCreatePO) {
      return hasPermission('canCreatePurchaseOrders') ? (
        <CreatePurchaseOrderForm onBack={handleBackToList} onComplete={handleFormComplete} />
      ) : (
        <AccessDenied module="Create Purchase Order" onBack={handleBackToList} />
      );
    }
    
    // Suppliers
    if (currentView === "suppliers" && showAddSupplier) {
      return hasPermission('canManageSuppliers') ? (
        <AddSupplierForm 
          onBack={() => setShowAddSupplier(false)}
          onComplete={() => {
            setShowAddSupplier(false);
          }}
        />
      ) : (
        <AccessDenied module="Add Supplier" onBack={() => setShowAddSupplier(false)} />
      );
    }
    if (currentView === "suppliers" && editingSupplier) {
      return hasPermission('canManageSuppliers') ? (
        <EditSupplierForm 
          supplier={editingSupplier}
          onBack={() => setEditingSupplier(null)}
          onComplete={() => {
            setEditingSupplier(null);
          }}
        />
      ) : (
        <AccessDenied module="Edit Supplier" onBack={() => setEditingSupplier(null)} />
      );
    }
    
    // Reorder Requests
    if ((currentView === "reorders" || currentView === "inventory" || currentView === "dashboard") && showCreateReorder) {
      return hasPermission('canCreateReorders') ? (
        <CreateReorderRequestForm 
          onBack={() => {
            setShowCreateReorder(false);
            setPreselectedReorderProduct(null);
          }}
          onComplete={() => {
            setShowCreateReorder(false);
            setPreselectedReorderProduct(null);
          }}
          preselectedProduct={preselectedReorderProduct || undefined}
        />
      ) : (
        <AccessDenied module="Create Reorder Request" onBack={() => {
          setShowCreateReorder(false);
          setPreselectedReorderProduct(null);
        }} />
      );
    }
    
    // Invoices
    if (currentView === "invoices" && recordingPaymentInvoice) {
      return hasPermission('canApprovePayments') ? (
        <RecordPaymentForm 
          invoice={recordingPaymentInvoice}
          onBack={() => setRecordingPaymentInvoice(null)}
          onComplete={() => setRecordingPaymentInvoice(null)}
        />
      ) : (
        <AccessDenied module="Record Payment" onBack={() => setRecordingPaymentInvoice(null)} />
      );
    }

    switch (currentView) {
      case "dashboard":
        return hasPermission('canViewDashboard') ? (
          <DashboardOverview 
            onCreateReorder={(product) => {
              setPreselectedReorderProduct(product);
              setShowCreateReorder(true);
            }}
            onReviewBudget={() => {
              setCurrentView("budgets");
            }}
          />
        ) : <AccessDenied module="Dashboard" />;
      case "purchase-orders":
        return hasPermission('canViewPurchaseOrders') ? (
          <PurchaseOrdersList
            onSelectOrder={handleSelectOrder}
            onCreateNew={handleCreateNew}
          />
        ) : <AccessDenied module="Purchase Orders" />;
      case "suppliers":
        return hasPermission('canViewSuppliers') ? (
          <SuppliersModule 
            onAddSupplier={() => setShowAddSupplier(true)}
            onEditSupplier={(supplier) => setEditingSupplier(supplier)}
          />
        ) : <AccessDenied module="Suppliers" />;
      case "inventory":
        return hasPermission('canViewInventory') ? (
          <InventoryModule 
            onCreateReorder={(product) => {
              setPreselectedReorderProduct(product);
              setShowCreateReorder(true);
            }}
          />
        ) : <AccessDenied module="Inventory" />;
      case "reorders":
        return hasPermission('canViewReorders') ? (
          <ReorderRequestsModule 
            onCreateRequest={() => {
              setPreselectedReorderProduct(null);
              setShowCreateReorder(true);
            }}
          />
        ) : <AccessDenied module="Reorder Requests" />;
      case "quotations":
        return hasPermission('canViewQuotations') ? (
          <QuotationsModule />
        ) : <AccessDenied module="Quotations" />;
      case "invoices":
        return hasPermission('canViewInvoices') ? (
          <InvoicesModule 
            onRecordPayment={(invoice) => setRecordingPaymentInvoice(invoice)}
          />
        ) : <AccessDenied module="Invoices" />;
      case "budgets":
        return hasPermission('canViewBudgets') ? (
          <BudgetModule />
        ) : <AccessDenied module="Budget & Reports" />;
      case "settings":
        return hasPermission('canViewSettings') ? (
          <SettingsModule />
        ) : <AccessDenied module="Settings" />;
      default:
        return hasPermission('canViewDashboard') ? (
          <DashboardOverview 
            onCreateReorder={(product) => {
              setPreselectedReorderProduct(product);
              setShowCreateReorder(true);
            }}
            onReviewBudget={() => {
              setCurrentView("budgets");
            }}
          />
        ) : <AccessDenied module="Dashboard" />;
    }
  };

  return (
    <SidebarProvider>
      <Sidebar className="border-r premium-sidebar overflow-hidden">
        <SidebarContent className="h-full overflow-y-auto overflow-x-hidden">
          {/* Logo/Brand */}
          <div className="px-5 py-5 border-b border-border/50">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl shadow-md logo-glow">
                <ProcureMaxLogo className="h-6 w-6 text-white" />
              </div>
              <div>
                <h3 className="flex items-center gap-1.5">
                  ProcureMax
                  <Sparkles className="h-3.5 w-3.5 text-blue-500" />
                </h3>
              </div>
            </div>
            <p className="text-muted-foreground ml-[2.75rem] text-sm">
              Industrial Purchase Management
            </p>
            <div className="ml-[2.75rem] mt-2.5">
              <Badge 
                variant="secondary" 
                className="text-xs px-2.5 py-0.5 role-badge-shimmer bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/30 dark:to-indigo-950/30 border border-blue-200/50 dark:border-blue-800/50"
              >
                {roleLabels[currentUser.role]}
              </Badge>
            </div>
          </div>

          {/* Main Navigation - Operations */}
          {operationsItems.length > 0 && (
            <SidebarGroup className="px-3 py-3">
              <SidebarGroupLabel className="px-3 py-2 text-xs uppercase tracking-wider text-muted-foreground/70">
                Operations
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu className="gap-1.5">
                  {operationsItems.map((item) => (
                    <SidebarMenuItem key={item.id}>
                      <SidebarMenuButton
                        onClick={() => {
                          setCurrentView(item.id);
                          // Reset all navigation states
                          setSelectedOrder(null);
                          setShowCreatePO(false);
                          setShowAddSupplier(false);
                          setEditingSupplier(null);
                          setShowCreateReorder(false);
                          setPreselectedReorderProduct(null);
                          setRecordingPaymentInvoice(null);
                        }}
                        isActive={currentView === item.id}
                        className="sidebar-menu-button"
                        data-active={currentView === item.id}
                      >
                        <item.icon className="h-4 w-4" strokeWidth={2} />
                        <span>{item.label}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          )}

          {commercialItems.length > 0 && <div className="mx-6 my-2 border-t border-border/30" />}

          {/* Commercial */}
          {commercialItems.length > 0 && (
            <SidebarGroup className="px-3 py-3">
              <SidebarGroupLabel className="px-3 py-2 text-xs uppercase tracking-wider text-muted-foreground/70">
                Commercial
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu className="gap-1.5">
                  {commercialItems.map((item) => (
                    <SidebarMenuItem key={item.id}>
                      <SidebarMenuButton
                        onClick={() => {
                          setCurrentView(item.id);
                          // Reset all navigation states
                          setSelectedOrder(null);
                          setShowCreatePO(false);
                          setShowAddSupplier(false);
                          setEditingSupplier(null);
                          setShowCreateReorder(false);
                          setPreselectedReorderProduct(null);
                          setRecordingPaymentInvoice(null);
                        }}
                        isActive={currentView === item.id}
                        className="sidebar-menu-button"
                        data-active={currentView === item.id}
                      >
                        <item.icon className="h-4 w-4" strokeWidth={2} />
                        <span>{item.label}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          )}

          {insightsItems.length > 0 && <div className="mx-6 my-2 border-t border-border/30" />}

          {/* Insights */}
          {insightsItems.length > 0 && (
            <SidebarGroup className="px-3 py-3">
              <SidebarGroupLabel className="px-3 py-2 text-xs uppercase tracking-wider text-muted-foreground/70">
                Insights
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu className="gap-1.5">
                  {insightsItems.map((item) => (
                    <SidebarMenuItem key={item.id}>
                      <SidebarMenuButton
                        onClick={() => {
                          setCurrentView(item.id);
                          // Reset all navigation states
                          setSelectedOrder(null);
                          setShowCreatePO(false);
                          setShowAddSupplier(false);
                          setEditingSupplier(null);
                          setShowCreateReorder(false);
                          setPreselectedReorderProduct(null);
                          setRecordingPaymentInvoice(null);
                        }}
                        isActive={currentView === item.id}
                        className="sidebar-menu-button"
                        data-active={currentView === item.id}
                      >
                        <item.icon className="h-4 w-4" strokeWidth={2} />
                        <span>{item.label}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          )}

          {hasPermission('canViewSettings') && <div className="mx-6 my-2 border-t border-border/30" />}

          {/* Settings */}
          {hasPermission('canViewSettings') && (
            <SidebarGroup className="px-3 py-2 mt-auto pb-4">
              <SidebarGroupLabel className="px-3 py-2 text-xs uppercase tracking-wider text-muted-foreground/70">
                Admin
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      onClick={() => {
                        setCurrentView("settings");
                        // Reset all navigation states
                        setSelectedOrder(null);
                        setShowCreatePO(false);
                        setShowAddSupplier(false);
                        setEditingSupplier(null);
                        setShowCreateReorder(false);
                        setPreselectedReorderProduct(null);
                        setRecordingPaymentInvoice(null);
                      }}
                      isActive={currentView === "settings"}
                      className="sidebar-menu-button"
                      data-active={currentView === "settings"}
                    >
                      <Settings className="h-4 w-4" strokeWidth={2} />
                      <span>Settings</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          )}
        </SidebarContent>
      </Sidebar>

      <SidebarInset>
        {/* Top Navigation Bar */}
        <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 px-6">
          <SidebarTrigger className="hover:bg-accent/50 transition-colors" />
          
          {/* Search Bar */}
          <div className="flex-1 max-w-md">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search orders, suppliers, products..."
                className="pl-9 transition-all focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-2 ml-auto">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="relative hover:bg-accent/50 transition-all"
                  aria-label="Notifications"
                >
                  <Bell className="h-5 w-5" strokeWidth={2} />
                  {notifications.count > 0 && (
                    <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 animate-pulse bg-gradient-to-br from-blue-500 to-indigo-600">
                      {notifications.count}
                    </Badge>
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-80">
                <DropdownMenuLabel className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Bell className="h-4 w-4" />
                    Notifications
                  </div>
                  <span className="text-xs text-muted-foreground">
                    ({roleLabels[currentUser.role]})
                  </span>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <div className="p-2 max-h-96 overflow-y-auto">
                  <div className="space-y-2">
                    {notifications.items.length > 0 ? (
                      notifications.items.map((item, index) => (
                        <div 
                          key={index} 
                          className="p-3 bg-gradient-to-br from-muted/50 to-muted rounded-lg hover:from-muted hover:to-muted/80 transition-all cursor-pointer border border-border/50"
                        >
                          <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1.5">
                            <span className="h-1.5 w-1.5 bg-blue-500 rounded-full"></span>
                            {item.type}
                          </p>
                          <p className="text-sm">{item.message}</p>
                        </div>
                      ))
                    ) : (
                      <div className="p-8 text-center text-muted-foreground">
                        <Bell className="h-8 w-8 mx-auto mb-2 opacity-30" />
                        <p>No new notifications</p>
                      </div>
                    )}
                  </div>
                </div>
              </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="gap-2 hover:bg-accent/50 transition-all">
                  <Avatar className="h-8 w-8 ring-2 ring-blue-500/20">
                    <AvatarFallback className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white">
                      {currentUser.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col items-start">
                    <span className="text-sm">{currentUser.name}</span>
                    <span className="text-xs text-muted-foreground">{roleLabels[currentUser.role]}</span>
                  </div>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64">
                <DropdownMenuLabel>
                  <div className="flex flex-col space-y-2">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-10 w-10 ring-2 ring-blue-500/20">
                        <AvatarFallback className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white">
                          {currentUser.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <p className="font-medium">{currentUser.name}</p>
                        <p className="text-xs text-muted-foreground">{currentUser.email}</p>
                      </div>
                    </div>
                    <Badge 
                      variant="outline" 
                      className="w-fit bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/30 dark:to-indigo-950/30 border-blue-200/50 dark:border-blue-800/50"
                    >
                      {roleLabels[currentUser.role]}
                    </Badge>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem 
                  onClick={() => setShowProfileDialog(true)}
                  className="cursor-pointer"
                >
                  <User className="h-4 w-4 mr-2" />
                  Profile
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onClick={() => setShowPreferencesDialog(true)}
                  className="cursor-pointer"
                >
                  <Settings className="h-4 w-4 mr-2" />
                  Preferences
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem 
                  onClick={() => setShowLogoutDialog(true)}
                  className="cursor-pointer text-destructive focus:text-destructive"
                >
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 p-6">
          {renderContent()}
        </main>
      </SidebarInset>

      {/* Dialogs */}
      <ProfileDialog open={showProfileDialog} onOpenChange={setShowProfileDialog} />
      <PreferencesDialog open={showPreferencesDialog} onOpenChange={setShowPreferencesDialog} />
      <LogoutDialog 
        open={showLogoutDialog} 
        onOpenChange={setShowLogoutDialog}
        onConfirm={handleLogout}
      />
    </SidebarProvider>
  );
}

export default function App() {
  return (
    <RoleProvider>
      <DataProvider>
        <AppContent />
        <Toaster />
      </DataProvider>
    </RoleProvider>
  );
}