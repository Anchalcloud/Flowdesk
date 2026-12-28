
import {
  LayoutDashboard,
  ClipboardList,
  Bell,
  Building2,
  Users,
  Settings,
  CircleHelp,
  LogOut,
  Workflow,
} from "lucide-react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.tsx";


const navigation = [
  {
    name: "Dashboard",
    icon: LayoutDashboard,
    path: "/",
  },
  {
    name: "Requests",
    icon: ClipboardList,
    path: "/requests",
  },
  {
    name: "Notifications",
    icon: Bell,
    path: "/notifications",
  },
];

const adminNavigation = [
  {
    name: "Departments",
    icon: Building2,
    path: "/departments",
  },
  {
    name: "Users",
    icon: Users,
    path: "/users",
  },
];

function Sidebar() {

  const { role } = useAuth();

  return (
    <aside className="flex h-screen w-64 flex-col bg-[#111827] text-gray-300">
      {/* Brand */}
      <div className="flex h-20 items-center gap-3 border-b border-white/10 px-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500 text-white">
          <Workflow size={23} />
        </div>

        <div>
          <h1 className="text-xl font-bold tracking-wide text-white">
            FlowDesk
          </h1>
          <p className="text-xs text-gray-400">
            Workplace Management
          </p>
        </div>
      </div>

      {/* Main Navigation */}
      <nav className="flex-1 space-y-2 px-4 py-6">
        <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-gray-500">
          Workspace
        </p>

        {navigation.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-indigo-500 text-white shadow-lg shadow-indigo-500/20"
                      : "text-gray-400 hover:bg-white/5 hover:text-white"
              }`}
              >
                <Icon size={19} />
                <span>{item.name}</span>
            </NavLink>
          );
        })}

        <div className="pt-6">
          <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-gray-500">
            Administration
          </p>

          {adminNavigation.filter((item) => role === "ADMIN" || item.name === "Departments")
            .map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-indigo-500 text-white shadow-lg shadow-indigo-500/20"
                      : "text-gray-400 hover:bg-white/5 hover:text-white"
              }`}
              >
                <Icon size={19} />
                <span>{item.name}</span>
            </NavLink>
              
            );
          })}
        </div>
      </nav>

      {/* Bottom Navigation */}
      <div className="space-y-2 border-t border-white/10 px-4 py-5">
        <a
          href="/settings"
          className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-gray-400 transition-colors hover:bg-white/5 hover:text-white"
        >
          <Settings size={19} />
          Settings
        </a>

        <a
          href="/help"
          className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-gray-400 transition-colors hover:bg-white/5 hover:text-white"
        >
          <CircleHelp size={19} />
          Help & Support
        </a>

        <button className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm text-gray-400 transition-colors hover:bg-red-500/10 hover:text-red-400">
          <LogOut size={19} />
          Logout
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
