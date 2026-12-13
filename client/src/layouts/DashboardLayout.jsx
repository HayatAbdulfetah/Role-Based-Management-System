import { useState, useContext, useEffect, useRef } from "react";
import { Outlet, Navigate, useNavigate, useLocation } from "react-router-dom";
import { Search, Bell, Menu, CheckCheck, Calendar, Users, ShieldCheck, X } from "lucide-react";
import { AuthContext } from "../context/AuthContext";
import Sidebar from "../components/Sidebar";

const INITIAL_NOTIFICATIONS = [
  {
    id: "notif-1",
    title: "Upcoming Session Reminder",
    description: "General Assembly & Division Sync starts at 2:00 PM.",
    time: "10m ago",
    read: false,
    type: "event",
  },
  {
    id: "notif-2",
    title: "Member Directory Synced",
    description: "All member profiles and division records are up to date.",
    time: "1h ago",
    read: false,
    type: "members",
  },
  {
    id: "notif-3",
    title: "RBAC Security Active",
    description: "Role-based permissions are enforced for your session.",
    time: "Today",
    read: true,
    type: "security",
  },
];

const DashboardLayout = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);

  const notifRef = useRef(null);
  const searchRef = useRef(null);

  // Close popovers on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Protected Route Logic: redirect unauthenticated users
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const firstName = user?.fullName?.trim().split(" ")[0] || "User";
  const unreadCount = notifications.filter((n) => !n.read).length;

  const quickLinks = [
    { label: "Dashboard Overview", path: "/", roles: ["Admin", "Supervisor", "User"] },
    { label: "All Members Directory", path: "/members", roles: ["Admin", "Supervisor", "User"] },
    { label: "Attendance Tracking", path: "/attendance", roles: ["Admin", "Supervisor"] },
    { label: "Account Settings", path: "/settings", roles: ["Admin", "Supervisor", "User"] },
  ].filter(
    (item) =>
      item.roles.includes(user.role) &&
      item.label.toLowerCase().includes(globalSearch.toLowerCase()),
  );

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const handleToggleRead = (id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: !n.read } : n)),
    );
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = globalSearch.trim();
    if (!trimmed) return;
    setSearchFocused(false);
    if (location.pathname !== "/members" && location.pathname !== "/attendance") {
      navigate("/members");
    }
  };

  const getNotifIcon = (type) => {
    if (type === "event") return <Calendar className="h-4 w-4 text-blue-600 dark:text-blue-400" />;
    if (type === "members") return <Users className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />;
    return <ShieldCheck className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />;
  };

  return (
    <div className="flex h-screen overflow-hidden bg-[#F4F7FE] dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      {/* Left Rounded Sidebar */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Right Content Area (independently scrollable) */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-y-auto">
        {/* Top Header */}
        <header className="sticky top-0 z-30 shrink-0 bg-[#F4F7FE]/90 dark:bg-slate-950/90 backdrop-blur-md px-4 sm:px-8 py-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            {/* Greeting + Mobile Menu Button */}
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open navigation menu"
                className="lg:hidden p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 shadow-sm"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
                  Hello {firstName} <span aria-hidden="true">👋</span>
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                  {new Date().toLocaleDateString("en-US", {
                    weekday: "long",
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </p>
              </div>
            </div>

            {/* Right Controls: Search + Notifications + User Profile */}
            <div className="flex items-center gap-3 sm:gap-4 ml-auto">
              {/* Working Global Search Input */}
              <div ref={searchRef} className="relative hidden md:block w-64 lg:w-72">
                <form onSubmit={handleSearchSubmit}>
                  <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={globalSearch}
                    onFocus={() => setSearchFocused(true)}
                    onChange={(e) => {
                      setGlobalSearch(e.target.value);
                      setSearchFocused(true);
                    }}
                    placeholder="Search members or pages..."
                    aria-label="Global search"
                    className="w-full pl-10 pr-8 py-2.5 text-sm rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0a2c6d]/25 dark:focus:ring-blue-500/40 shadow-sm transition-all"
                  />
                  {globalSearch && (
                    <button
                      type="button"
                      onClick={() => setGlobalSearch("")}
                      aria-label="Clear search"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </form>

                {searchFocused && globalSearch.trim() !== "" && (
                  <div className="absolute left-0 right-0 mt-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-lg p-2 z-50">
                    <p className="px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Quick Jump
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchFocused(false);
                        navigate("/members");
                      }}
                      className="w-full text-left px-3 py-2 text-sm rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 flex items-center justify-between"
                    >
                      <span>Search &ldquo;{globalSearch}&rdquo; in Members</span>
                      <span className="text-xs text-[#0a2c6d] dark:text-blue-400 font-medium">
                        Go →
                      </span>
                    </button>
                    {quickLinks.map((item) => (
                      <button
                        key={item.path}
                        type="button"
                        onClick={() => {
                          setSearchFocused(false);
                          navigate(item.path);
                        }}
                        className="w-full text-left px-3 py-2 text-sm rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Interactive Notification Bell */}
              <div ref={notifRef} className="relative">
                <button
                  type="button"
                  onClick={() => setNotifOpen((prev) => !prev)}
                  aria-label="Open notifications"
                  aria-expanded={notifOpen}
                  className="relative p-2.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 shadow-sm transition-colors"
                >
                  <Bell className="h-5 w-5" />
                  {unreadCount > 0 && (
                    <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-red-500 ring-2 ring-white dark:ring-slate-900" />
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl p-4 z-50">
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                      <div className="flex items-center gap-2">
                        <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                          Notifications
                        </h2>
                        {unreadCount > 0 && (
                          <span className="px-2 py-0.5 text-[11px] font-semibold rounded-full bg-blue-100 text-[#0a2c6d] dark:bg-blue-900/50 dark:text-blue-300">
                            {unreadCount} new
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={handleMarkAllRead}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#0a2c6d] dark:text-blue-400 hover:underline"
                      >
                        <CheckCheck className="h-3.5 w-3.5" />
                        Mark all read
                      </button>
                    </div>

                    <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-72 overflow-y-auto">
                      {notifications.map((notif) => (
                        <button
                          key={notif.id}
                          type="button"
                          onClick={() => handleToggleRead(notif.id)}
                          className={`w-full text-left py-3 px-2 rounded-xl flex items-start gap-3 transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/60 ${
                            notif.read ? "opacity-70" : ""
                          }`}
                        >
                          <div className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 shrink-0 mt-0.5">
                            {getNotifIcon(notif.type)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                                {notif.title}
                              </p>
                              <span className="text-[11px] text-slate-400 shrink-0">
                                {notif.time}
                              </span>
                            </div>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                              {notif.description}
                            </p>
                          </div>
                          {!notif.read && (
                            <span className="h-2 w-2 rounded-full bg-blue-600 shrink-0 mt-2" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* User Profile Badge */}
              <button
                type="button"
                onClick={() => navigate("/settings")}
                className="flex items-center gap-3 pl-2 pr-3 py-1.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors text-left"
              >
                <div className="h-9 w-9 rounded-xl bg-[#0a2c6d] dark:bg-blue-600 text-white flex items-center justify-center font-bold text-sm shrink-0">
                  {user?.fullName?.charAt(0)?.toUpperCase() || "U"}
                </div>
                <div className="hidden sm:block leading-tight">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    {user?.fullName}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {user?.role}
                  </p>
                </div>
              </button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 px-4 sm:px-8 pb-8 pt-2">
          <Outlet context={{ globalSearch, setGlobalSearch }} />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
