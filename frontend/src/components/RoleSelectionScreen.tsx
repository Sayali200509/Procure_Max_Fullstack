import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { ShoppingCart, User, Building2, Package, FileCheck, Shield, Sparkles } from "lucide-react";
import { UserRole, roleLabels, roleDescriptions, User as UserType } from "../lib/roleContext";
import { Badge } from "./ui/badge";
import { ProcureMaxLogo } from "./ProcureMaxLogo";

interface RoleSelectionScreenProps {
  onSelectRole: (user: UserType) => void;
}

// Mock users for each role
const mockUsers: Record<UserRole, UserType> = {
  'account-manager': {
    id: 1,
    name: 'Sarah Johnson',
    email: 'sarah.johnson@procuremax.com',
    role: 'account-manager',
    department: 'Finance',
  },
  'inventory-officer': {
    id: 2,
    name: 'David Miller',
    email: 'david.miller@procuremax.com',
    role: 'inventory-officer',
    department: 'Warehouse',
  },
  'vendor': {
    id: 3,
    name: 'TechPro Solutions',
    email: 'sales@techpro.com',
    role: 'vendor',
    department: 'External Supplier',
  },
  'purchase-manager': {
    id: 4,
    name: 'Michael Chen',
    email: 'michael.chen@procuremax.com',
    role: 'purchase-manager',
    department: 'Procurement',
  },
  'it-admin': {
    id: 5,
    name: 'Admin User',
    email: 'admin@procuremax.com',
    role: 'it-admin',
    department: 'IT',
  },
};

const roleIcons: Record<UserRole, React.ComponentType<{ className?: string }>> = {
  'account-manager': FileCheck,
  'inventory-officer': Package,
  'vendor': Building2,
  'purchase-manager': User,
  'it-admin': Shield,
};

export function RoleSelectionScreen({ onSelectRole }: RoleSelectionScreenProps) {
  const roles: UserRole[] = [
    'account-manager',
    'inventory-officer',
    'vendor',
    'purchase-manager',
    'it-admin',
  ];

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-background via-muted/30 to-background p-6">
      <div className="w-full max-w-5xl">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 shadow-lg logo-glow">
            <ProcureMaxLogo className="h-12 w-12 text-white" />
          </div>
          <div className="flex items-center justify-center gap-2 mb-2">
            <h1>Welcome to ProcureMax</h1>
            <Sparkles className="h-6 w-6 text-blue-500" />
          </div>
          <Badge 
            variant="outline" 
            className="mb-3 bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-950/30 dark:to-orange-950/30 border-amber-300/50 dark:border-amber-800/50 text-amber-700 dark:text-amber-400"
          >
            <Sparkles className="h-3 w-3 mr-1" />
            Demo Mode - Role Selection
          </Badge>
          <p className="text-muted-foreground">
            Select your role to continue to the appropriate dashboard
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {roles.map((role) => {
            const Icon = roleIcons[role];
            const user = mockUsers[role];
            
            return (
              <Card 
                key={role} 
                className="cursor-pointer transition-all hover:shadow-lg hover:border-blue-500/50 hover:scale-[1.02] active:scale-[0.98] bg-gradient-to-br from-card to-card/50"
                onClick={() => onSelectRole(user)}
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 bg-gradient-to-br from-blue-500/10 to-indigo-500/10 rounded-xl border border-blue-500/20">
                        <Icon className="h-5 w-5 text-blue-600 dark:text-blue-400" strokeWidth={2} />
                      </div>
                      <div>
                        <CardTitle className="text-base">{roleLabels[role]}</CardTitle>
                      </div>
                    </div>
                  </div>
                  <CardDescription className="mt-2 min-h-[3rem]">
                    {roleDescriptions[role]}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <User className="h-3 w-3 text-muted-foreground" />
                        <p className="text-muted-foreground">{user.name}</p>
                      </div>
                      <div className="text-muted-foreground">{user.email}</div>
                    </div>
                    <Button 
                      className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700" 
                      size="sm"
                    >
                      Continue as {roleLabels[role]}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="mt-6 text-center space-y-2">
          <p className="text-muted-foreground">
            This is a demonstration system showing different user role perspectives
          </p>
          <p className="text-xs text-muted-foreground/70">
            In production, users would log in directly with assigned roles
          </p>
        </div>
      </div>
    </div>
  );
}