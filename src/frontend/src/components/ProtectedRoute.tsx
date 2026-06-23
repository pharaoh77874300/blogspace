import { Button } from "@/components/ui/button";
import { ShieldOff } from "lucide-react";
import type { ReactNode } from "react";
import { useAuth } from "../hooks/use-auth";
import { EmptyState } from "./EmptyState";
import { LoadingSpinner } from "./LoadingSpinner";

interface ProtectedRouteProps {
  children: ReactNode;
  require: "authenticated" | "admin" | "owner-or-admin";
}

export function ProtectedRoute({ children, require }: ProtectedRouteProps) {
  const { isLoggedIn, isAdmin, isOwner, isLoading, login } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[40vh]">
        <LoadingSpinner size="lg" label="Checking permissions…" />
      </div>
    );
  }

  if (!isLoggedIn) {
    return (
      <EmptyState
        icon={ShieldOff}
        title="Sign in required"
        description="Please sign in with Internet Identity to access this page."
        action={{ label: "Sign In", onClick: login }}
        className="min-h-[40vh]"
      />
    );
  }

  const hasAccess =
    require === "authenticated" ||
    (require === "admin" && isAdmin) ||
    (require === "owner-or-admin" && (isAdmin || isOwner));

  if (!hasAccess) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[40vh] gap-4 text-center">
        <ShieldOff
          className="h-12 w-12 text-muted-foreground"
          aria-hidden="true"
        />
        <div>
          <h2 className="font-display text-xl font-semibold text-foreground">
            Access Denied
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            You don't have permission to view this page.
          </p>
        </div>
        <Button variant="outline" onClick={() => window.history.back()}>
          Go Back
        </Button>
      </div>
    );
  }

  return <>{children}</>;
}
