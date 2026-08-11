import { useState, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import logo from "../assets/logo.png";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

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
    }
  };

  return (
    // 1. OUTER CONTAINER: Full screen, forces content to the absolute center
    <div className="min-h-screen relative flex items-center justify-center w-full">
      {/* 2. BACKGROUND LAYER: Split 50/50 (Gray Left, White Right) sitting behind the form */}
      <div className="absolute inset-0 flex z-0">
        <div className="w-full lg:w-3/5 bg-[#e6e9f8]"></div>
        <div className="hidden lg:block lg:w-2/5 bg-white"></div>
      </div>

      {/* 3. FOREGROUND LAYER: The Form, no background color, perfectly centered */}
      <div className="relative z-10 w-full max-w-[400px] px-6 sm:px-0">
        {/* Logo */}
        <div className="flex items-center gap-2.5 mb-10">
          <img
            src={logo}
            alt="Logo Icon"
            className="h-8 w-auto object-contain"
          />
          <span className="text-[28px] font-bold text-[#09275f] tracking-tight">
            Logoipsum
          </span>
        </div>

        {/* Headings */}
        <div className="mb-8">
          <h1 className="text-[32px] font-bold text-[#111827] mb-2">
            Welcome 👋
          </h1>
          <p className="text-[14px] text-[#64748b]">Please login here</p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-3 bg-red-50 border border-red-200 text-red-600 rounded-lg text-sm text-center">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleLogin} className="space-y-6" autoComplete="off">
          {/* Hidden inputs to trick browser autofill */}
          <input type="text" name="fakeusernameremembered" className="hidden" />
          <input
            type="password"
            name="fakepasswordremembered"
            className="hidden"
          />

          {/* Email Input */}
          <div className="relative">
            <label className="absolute -top-[10px] left-3 bg-[#F8F9FD] px-2 text-[12px] font-semibold text-[#0a2c6d]">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="new-password"
              placeholder="robertallen@example.com"
              className="w-full px-4 py-4 bg-transparent border border-[#395d88] rounded-[10px] text-sm text-[#1e293b] outline-none focus:border-[#0a2c6d] focus:ring-1 focus:ring-[#0a2c6d] transition-all placeholder-[#94a3b8]"
              required
            />
          </div>

          {/* Password Input */}
          <div className="relative">
            <label className="absolute -top-[10px] left-3 bg-[#F8F9FD] px-2 text-[12px] font-semibold text-[#0a2c6d]">
              Password
            </label>
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              placeholder="••••••••••••"
              className="w-full px-4 py-4 bg-transparent border border-[#395d88] rounded-[10px] text-sm text-[#1e293b] outline-none focus:border-[#0a2c6d] focus:ring-1 focus:ring-[#0a2c6d] transition-all tracking-widest placeholder-[#94a3b8] pr-12"
              required
            />

            {/* Password Toggle Button */}
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-[16px] text-[#94a3b8] hover:text-[#0a2c6d] transition-colors"
            >
              {showPassword ? (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={1.5}
                  stroke="currentColor"
                  className="w-5 h-5"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
              ) : (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={1.5}
                  stroke="currentColor"
                  className="w-5 h-5"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88"
                  />
                </svg>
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
              className="ml-2 text-sm text-[#475569] cursor-pointer select-none"
            >
              Remember Me
            </label>
          </div>

          {/* Login Button */}
          <button
            type="submit"
            className="w-full bg-[#0a2c6d] hover:bg-[#082254] text-white py-[16px] rounded-[10px] text-[15px] font-semibold transition-colors mt-2"
          >
            Login
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
