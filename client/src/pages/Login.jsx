import { useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { ThemeContext } from "../context/ThemeContext";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Eye, EyeOff, Sun, Moon } from "lucide-react";
import logo from "../assets/logo.png";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const { login } = useContext(AuthContext);
  const { theme, toggleTheme } = useContext(ThemeContext);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const response = await axios.post(
        "http://localhost:5000/api/auth/login",
        {
          email,
          password,
        },
      );

      login(response.data);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "An error occurred during login");
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center w-full overflow-hidden bg-[#e6e9f8] dark:bg-slate-950 transition-colors duration-200">
      {/* Multi-Layered Split Background with Ambient Glows & Dot Pattern */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        {/* Base Split Surface */}
        <div className="absolute inset-0 flex">
          <div className="w-full lg:w-3/5 bg-gradient-to-br from-[#e6e9f8] via-[#eef1fc] to-[#dce3fa] dark:from-slate-950 dark:via-slate-950 dark:to-[#0b1530]" />
          <div className="hidden lg:block lg:w-2/5 bg-gradient-to-b from-white via-[#f8faff] to-[#eef2ff] dark:from-slate-900 dark:via-slate-900 dark:to-slate-950" />
        </div>

        {/* Subtle Geometric Dot Grid Overlay */}
        <div
          className="absolute inset-0 opacity-[0.08] dark:opacity-[0.1] bg-[radial-gradient(#0a2c6d_1px,transparent_1px)] dark:bg-[radial-gradient(#60a5fa_1px,transparent_1px)] [background-size:24px_24px]"
          aria-hidden="true"
        />

        {/* Ambient Blurred Orbs harmonizing with #0a2c6d & Blue Palette */}
        <div
          className="absolute -top-32 -left-28 h-[420px] w-[420px] rounded-full bg-[#0a2c6d]/15 dark:bg-blue-600/20 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="absolute -bottom-36 left-1/4 h-[380px] w-[380px] rounded-full bg-blue-400/20 dark:bg-indigo-600/15 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="hidden lg:block absolute top-1/4 -right-24 h-[340px] w-[340px] rounded-full bg-[#0a2c6d]/10 dark:bg-blue-500/15 blur-3xl"
          aria-hidden="true"
        />
      </div>

      {/* Theme Toggle in Corner */}
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
        className="absolute top-6 right-6 z-20 p-2.5 rounded-2xl bg-white/90 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 shadow-sm hover:scale-105 transition-all"
      >
        {theme === "dark" ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
      </button>

      {/* Foreground Form */}
      <div className="relative z-10 w-full max-w-[400px] px-6 sm:px-0">
        {/* Brand Logo (without placeholder text) */}
        <div className="flex items-center gap-3 mb-10">
          <div className="bg-white rounded-2xl p-2.5 shadow-sm inline-flex items-center justify-center">
            <img
              src={logo}
              alt="Organization Logo"
              className="h-8 w-auto object-contain"
            />
          </div>
        </div>

        {/* Headings */}
        <div className="mb-8">
          <h1 className="text-[32px] font-bold text-[#111827] dark:text-white mb-2">
            Welcome <span aria-hidden="true">👋</span>
          </h1>
          <p className="text-[14px] text-[#64748b] dark:text-slate-400">
            Please login here
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-3 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 rounded-xl text-sm text-center">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleLogin} className="space-y-6" autoComplete="off">
          <input type="text" name="fakeusernameremembered" className="hidden" />
          <input
            type="password"
            name="fakepasswordremembered"
            className="hidden"
          />

          {/* Email Input */}
          <div className="relative">
            <label
              htmlFor="login-email"
              className="absolute -top-[10px] left-3 bg-[#e6e9f8] dark:bg-slate-950 px-2 text-[12px] font-semibold text-[#0a2c6d] dark:text-blue-400 rounded"
            >
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="new-password"
              placeholder="robertallen@example.com"
              className="w-full px-4 py-4 bg-transparent border border-[#395d88] dark:border-slate-700 rounded-[10px] text-sm text-[#1e293b] dark:text-white outline-none focus:border-[#0a2c6d] dark:focus:border-blue-500 focus:ring-1 focus:ring-[#0a2c6d] dark:focus:ring-blue-500 transition-all placeholder-[#94a3b8]"
              required
            />
          </div>

          {/* Password Input */}
          <div className="relative">
            <label
              htmlFor="login-password"
              className="absolute -top-[10px] left-3 bg-[#e6e9f8] dark:bg-slate-950 px-2 text-[12px] font-semibold text-[#0a2c6d] dark:text-blue-400 rounded"
            >
              Password
            </label>
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              placeholder="••••••••••••"
              className="w-full px-4 py-4 bg-transparent border border-[#395d88] dark:border-slate-700 rounded-[10px] text-sm text-[#1e293b] dark:text-white outline-none focus:border-[#0a2c6d] dark:focus:border-blue-500 focus:ring-1 focus:ring-[#0a2c6d] dark:focus:ring-blue-500 transition-all tracking-widest placeholder-[#94a3b8] pr-12"
              required
            />

            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute right-4 top-[16px] text-[#94a3b8] hover:text-[#0a2c6d] dark:hover:text-blue-400 transition-colors"
            >
              {showPassword ? (
                <Eye className="w-5 h-5" />
              ) : (
                <EyeOff className="w-5 h-5" />
              )}
            </button>
          </div>

          {/* Remember Me */}
          <div className="flex items-center pt-1">
            <input
              type="checkbox"
              id="remember"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="w-4 h-4 rounded border-[#cbd5e1] text-[#0a2c6d] focus:ring-[#0a2c6d] accent-[#0a2c6d] cursor-pointer"
            />
            <label
              htmlFor="remember"
              className="ml-2 text-sm text-[#475569] dark:text-slate-300 cursor-pointer select-none"
            >
              Remember Me
            </label>
          </div>

          {/* Login Button */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-[#0a2c6d] hover:bg-[#082254] dark:bg-blue-600 dark:hover:bg-blue-700 text-white py-[16px] rounded-[10px] text-[15px] font-semibold transition-colors mt-2 disabled:opacity-60"
          >
            {submitting ? "Logging in..." : "Login"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
