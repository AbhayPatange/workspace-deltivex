import { Outlet, useLocation } from "react-router-dom";
import { Sidebar } from "./Sidebar.jsx";
import { Topbar } from "./Topbar.jsx";
import { WorkspaceProvider } from "../../context/WorkspaceContext.jsx";

// Simple path -> page title lookup. We use plain <Routes> (not a data
// router), so useMatches()/route "handle" data isn't available here.
const PAGE_TITLES = [
  { match: /^\/workspace\/dashboard/, title: "Dashboard" },
  { match: /^\/workspace\/projects\/[^/]+/, title: "Project" },
  { match: /^\/workspace\/projects/, title: "Projects" },
  { match: /^\/workspace\/tasks/, title: "Tasks" },
  { match: /^\/workspace\/team/, title: "Team" },
  { match: /^\/workspace\/clients/, title: "Clients" },
  { match: /^\/workspace\/documents/, title: "Documents" },
  { match: /^\/workspace\/notifications/, title: "Notifications" },
  { match: /^\/workspace\/activity/, title: "Activity" },
  { match: /^\/workspace\/finance/, title: "Finance" },
  { match: /^\/workspace\/settings/, title: "Settings" },
];

function getTitleForPath(pathname) {
  return PAGE_TITLES.find((entry) => entry.match.test(pathname))?.title || "Workspace";
}

export function DashboardLayout() {
  const location = useLocation();
  const title = getTitleForPath(location.pathname);

  return (
    <WorkspaceProvider>
      <div className="flex min-h-screen bg-bg">
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <Topbar title={title} />
          <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
            <Outlet />
          </main>
        </div>
      </div>
    </WorkspaceProvider>
  );
}