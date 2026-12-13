import { useContext } from "react";
import { Sun, Moon, CalendarCheck, Phone, UserCheck } from "lucide-react";
import { AuthContext } from "../context/AuthContext";
import { ThemeContext } from "../context/ThemeContext";

const Settings = () => {
  const { user } = useContext(AuthContext);
  const {
    theme,
    setTheme,
    autoAddEvents,
    setAutoAddEvents,
    publicPhone,
    setPublicPhone,
  } = useContext(ThemeContext);

  return (
    <div className="w-full max-w-4xl space-y-6">
      {/* System Preferences Card */}
      <section className="bg-white dark:bg-slate-900 rounded-[24px] p-6 sm:p-8 shadow-sm border border-slate-100 dark:border-slate-800">
        <div className="mb-6">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            Settings
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Customize your appearance, calendar behavior, and privacy preferences.
          </p>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {/* Appearance: Light / Dark Dropdown */}
          <div className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="p-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-[#0a2c6d] dark:text-blue-400 shrink-0">
                {theme === "dark" ? (
                  <Moon className="h-5 w-5" />
                ) : (
                  <Sun className="h-5 w-5" />
                )}
              </div>
              <div>
                <label
                  htmlFor="settings-appearance-select"
                  className="text-sm font-semibold text-slate-900 dark:text-white block"
                >
                  Appearance
                </label>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Select how the workspace theme looks on your device
                </p>
              </div>
            </div>

            <select
              id="settings-appearance-select"
              value={theme}
              onChange={(e) => setTheme(e.target.value)}
              className="w-full sm:w-44 px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0a2c6d]/30 dark:focus:ring-blue-500/40"
            >
              <option value="light">Light</option>
              <option value="dark">Dark</option>
            </select>
          </div>

          {/* Automatically Add Events to Calendar */}
          <div className="py-5 flex items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 shrink-0">
                <CalendarCheck className="h-5 w-5" />
              </div>
              <div>
                <span
                  id="auto-events-label"
                  className="text-sm font-semibold text-slate-900 dark:text-white block"
                >
                  Automatically Add Events to Calendar
                </span>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Sync upcoming division events directly to your dashboard calendar
                </p>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={autoAddEvents}
              aria-labelledby="auto-events-label"
              onClick={() => setAutoAddEvents((prev) => !prev)}
              className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#0a2c6d]/40 ${
                autoAddEvents
                  ? "bg-[#0a2c6d] dark:bg-blue-600"
                  : "bg-slate-200 dark:bg-slate-700"
              }`}
            >
              <span
                aria-hidden="true"
                className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                  autoAddEvents ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </button>
          </div>

          {/* Make your Phone Public */}
          <div className="py-5 flex items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 shrink-0">
                <Phone className="h-5 w-5" />
              </div>
              <div>
                <span
                  id="public-phone-label"
                  className="text-sm font-semibold text-slate-900 dark:text-white block"
                >
                  Make your Phone Public
                </span>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Allow member phone numbers to be displayed in the directory
                </p>
              </div>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={publicPhone}
              aria-labelledby="public-phone-label"
              onClick={() => setPublicPhone((prev) => !prev)}
              className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-[#0a2c6d]/40 ${
                publicPhone
                  ? "bg-[#0a2c6d] dark:bg-blue-600"
                  : "bg-slate-200 dark:bg-slate-700"
              }`}
            >
              <span
                aria-hidden="true"
                className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                  publicPhone ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </button>
          </div>
        </div>
      </section>

      {/* Profile Info Card */}
      <section className="bg-white dark:bg-slate-900 rounded-[24px] p-6 sm:p-8 shadow-sm border border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-[#0a2c6d] dark:text-blue-400">
            <UserCheck className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Profile Information
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Account identity and assigned access level
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <span className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Full Name
            </span>
            <div className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium text-slate-900 dark:text-white">
              {user?.fullName || "—"}
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Email Address
            </span>
            <div className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm font-medium text-slate-900 dark:text-white truncate">
              {user?.email || "—"}
            </div>
          </div>

          <div>
            <span className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Role
            </span>
            <div className="w-full px-4 py-3 bg-blue-50/70 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900/50 rounded-xl text-sm font-bold text-[#0a2c6d] dark:text-blue-400">
              {user?.role || "User"}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Settings;
