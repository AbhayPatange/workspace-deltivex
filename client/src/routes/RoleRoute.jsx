import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.js";

/**
 * Gate for pages restricted to specific permissions (e.g. Team, Activity,
 * Admin Settings). Renders children only if the user holds at least one
 * of the required permissions; otherwise redirects to the dashboard.
 *
 * This is UI-level only. The API re-verifies every request server-side.
 */
export function RoleRoute({ anyOf = [] }) {
  const { canAny } = useAuth();

  if (anyOf.length && !canAny(anyOf)) {
    return <Navigate to="/workspace/dashboard" replace />;
  }

  return <Outlet />;
}
