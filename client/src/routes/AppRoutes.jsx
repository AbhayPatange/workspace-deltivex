import { Navigate, Route, Routes } from "react-router-dom";
import { ProtectedRoute } from "./ProtectedRoute.jsx";
import { RoleRoute } from "./RoleRoute.jsx";
import { DashboardLayout } from "../components/layout/DashboardLayout.jsx";
import { useAuth } from "../hooks/useAuth.js";
import { PERMISSIONS } from "../utils/permissions.js";

import Login from "../pages/auth/Login.jsx";
import ForgotPassword from "../pages/auth/ForgotPassword.jsx";
import ResetPassword from "../pages/auth/ResetPassword.jsx";

import Dashboard from "../pages/Dashboard.jsx";
import Projects from "../pages/Projects.jsx";
import ProjectDetails from "../pages/ProjectDetails.jsx";
import Tasks from "../pages/Tasks.jsx";
import Team from "../pages/Team.jsx";
import Notifications from "../pages/Notifications.jsx";
import ActivityPage from "../pages/Activity.jsx";
import Settings from "../pages/Settings.jsx";
import NotFound from "../pages/NotFound.jsx";

export function AppRoutes() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <Routes>
      {/* Public auth routes */}
      <Route
        path="/login"
        element={isLoading ? null : isAuthenticated ? <Navigate to="/workspace/dashboard" replace /> : <Login />}
      />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      <Route path="/" element={<Navigate to="/workspace/dashboard" replace />} />

      {/* Protected workspace routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/workspace/dashboard" element={<Dashboard />} handle={{ title: "Dashboard" }} />

          <Route element={<RoleRoute anyOf={[PERMISSIONS.PROJECTS_VIEW]} />}>
            <Route path="/workspace/projects" element={<Projects />} handle={{ title: "Projects" }} />
            <Route path="/workspace/projects/:id" element={<ProjectDetails />} handle={{ title: "Project" }} />
          </Route>

          <Route element={<RoleRoute anyOf={[PERMISSIONS.TASKS_VIEW]} />}>
            <Route path="/workspace/tasks" element={<Tasks />} handle={{ title: "Tasks" }} />
          </Route>

          <Route element={<RoleRoute anyOf={[PERMISSIONS.TEAM_VIEW]} />}>
            <Route path="/workspace/team" element={<Team />} handle={{ title: "Team" }} />
          </Route>

          <Route element={<RoleRoute anyOf={[PERMISSIONS.NOTIFICATIONS_VIEW]} />}>
            <Route path="/workspace/notifications" element={<Notifications />} handle={{ title: "Notifications" }} />
          </Route>

          <Route element={<RoleRoute anyOf={[PERMISSIONS.ACTIVITY_VIEW]} />}>
            <Route path="/workspace/activity" element={<ActivityPage />} handle={{ title: "Activity" }} />
          </Route>

          <Route path="/workspace/settings" element={<Settings />} handle={{ title: "Settings" }} />
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
