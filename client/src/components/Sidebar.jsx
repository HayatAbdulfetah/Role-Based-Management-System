import { useContext } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  ClipboardCheck,
  Settings,
  LogOut,
  Sun,
  Moon,
  X,
} from "lucide-react";
import { AuthContext } from "../context/AuthContext";
import { ThemeContext } from "../context/ThemeContext";
import logo from "../assets/logo.png";

const Sidebar = ({ isOpen = false, onClose }) => {
  const { user, logout } = useContext(AuthContext);
  const { theme, setTheme } = useContext(ThemeContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const navLinks = [
    {
      name: "Dashboard",
      path: "/",
      icon: LayoutDashboard,
      roles: ["Admin", "Supervisor", "User"],
    },
    {
      name: "All Members",
      path: "/members",
      icon: Users,
      roles: ["Admin", "Supervisor", "User"],
    },
    {
      name: "Attendance",
      path: "/attendance",
      icon: ClipboardCheck,
      roles: ["Admin", "Supervisor"],
    },
    {
      name: "Settings",
      path: "/settings",
      icon: Settings,
      roles: ["Admin", "Supervisor", "User"],
    },
  ];

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 shrink-0 transform transition-transform duration-200 ease-out lg:sticky lg:top-4 lg:translate-x-0 lg:my-4 lg:ml-4 lg:h-[calc(100vh-2rem)] flex flex-col bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-r-[24px] lg:rounded-[24px] shadow-sm ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Sidebar Header / Brand Logo */}
        <div className="h-20 shrink-0 flex items-center justify-between px-6 border-b border-slate-100 dark:border-slate-800">
          <NavLink
            to="/"
            onClick={onClose}
            className="flex items-center gap-3 focus:outline-none"
          >
            <div className="bg-[#f4f7fe] dark:bg-white rounded-xl p-2 flex items-center justify-center shadow-sm">
              <img
                src={logo}
                alt="Organization Logo"
                className="h-7 w-auto object-contain"
              />
            </div>
          </NavLink>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav
          aria-label="Sidebar Navigation"
          className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto"
        >
          {navLinks.map((link) => {
            if (!link.roles.includes(user?.role)) return null;
            const IconComponent = link.icon;

            return (
              <NavLink
                key={link.name}
                to={link.path}
                end={link.path === "/"}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-medium transition-all ${
                    isActive
                      ? "bg-[#0a2c6d] text-white shadow-md shadow-blue-900/20 dark:bg-blue-600 dark:shadow-blue-600/20"
                      : "text-slate-600 dark:text-slate-400 hover:bg-slate-100/80 dark:hover:bg-slate-800/80 hover:text-[#0a2c6d] dark:hover:text-white"
                  }`
                }
              >
                <IconComponent className="h-5 w-5 shrink-0" />
                <span>{link.name}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Bottom Actions: Logout & Light/Dark Toggle */}
        <div className="p-4 shrink-0 border-t border-slate-100 dark:border-slate-800 space-y-3">
          {/* Dedicated Logout Button */}
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl border border-red-200 dark:border-red-900/60 bg-red-50/70 dark:bg-red-950/30 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors text-sm font-semibold"
          >
            <LogOut className="h-4 w-4" />
            <span>Logout</span>
          </button>

          {/* Segmented Light / Dark Mode Switcher */}
          <div
            role="group"
            aria-label="Theme switcher"
            className="grid grid-cols-2 gap-1 p-1 rounded-2xl bg-slate-100 dark:bg-slate-800"
          >
            <button
              type="button"
              onClick={() => setTheme("light")}
              aria-pressed={theme === "light"}
              className={`flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                theme === "light"
                  ? "bg-white text-[#0a2c6d] shadow-sm"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              }`}
            >
              <Sun className="h-3.5 w-3.5" />
              <span>Light</span>
            </button>
            <button
              type="button"
              onClick={() => setTheme("dark")}
              aria-pressed={theme === "dark"}
              className={`flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                theme === "dark"
                  ? "bg-slate-900 text-white shadow-sm"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
              }`}
            >
              <Moon className="h-3.5 w-3.5" />
              <span>Dark</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
