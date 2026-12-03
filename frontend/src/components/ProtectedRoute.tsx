import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";

import { useAppSelector } from "../store";
import type { RoleCode } from "../types/auth";

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles?: RoleCode[];
}

export function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { isAuthenticated, hydrating, user } = useAppSelector((s) => s.auth);
  const location = useLocation();

  if (hydrating) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-linen text-oliveink">
        <div className="rounded-xl border border-stoneborder bg-white px-6 py-4 shadow-card text-sm">
          Verifying kitchen session...
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  if (allowedRoles && user && !allowedRoles.includes(user.role_code)) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}
