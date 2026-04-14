import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { ShieldAlert, ArrowLeft } from "lucide-react";
import { useRole, roleLabels } from "../lib/roleContext";

interface AccessDeniedProps {
  module?: string;
  onBack?: () => void;
}

export function AccessDenied({ module = "this module", onBack }: AccessDeniedProps) {
  const { currentUser } = useRole();

  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10">
            <ShieldAlert className="h-8 w-8 text-destructive" />
          </div>
          <CardTitle>Access Denied</CardTitle>
          <CardDescription className="mt-2">
            You don't have permission to access {module}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="rounded-lg bg-muted p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Your Role:</span>
              <span>{currentUser ? roleLabels[currentUser.role] : 'Unknown'}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Department:</span>
              <span>{currentUser?.department || 'N/A'}</span>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-muted-foreground">
              If you believe you should have access to this module, please contact your system administrator or IT support team.
            </p>
            <p className="text-muted-foreground">
              Reference: Access request for "{module}"
            </p>
          </div>

          <div className="flex gap-2">
            {onBack && (
              <Button variant="outline" className="flex-1" onClick={onBack}>
                <ArrowLeft className="mr-2 h-4 w-4" />
                Go Back
              </Button>
            )}
            <Button variant="secondary" className="flex-1">
              Request Access
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
