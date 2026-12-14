
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";

const fieldClass =
  "w-full rounded-md border border-slate-300 bg-white px-4 py-3 text-slate-800 placeholder-slate-400 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-100";

const highlights = [
  "Donor and recipient registration",
  "Hospital coordination in one place",
  "Transplant request management",
];

function Logo({ className = "" }) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-white shadow">
        <svg
          viewBox="0 0 24 24"
          className="h-6 w-6 fill-sky-700"
          aria-hidden="true"
        >
          <path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z" />
        </svg>
      </span>

      <span className="text-2xl font-bold tracking-tight">
        LifeLink
      </span>
    </div>
  );
}

function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      // Step 1: Login and get JWT tokens
      const tokenResponse = await api.post("auth/login/", formData);

      const { access, refresh } = tokenResponse.data;

      // Step 2: Store tokens
      localStorage.setItem("access_token", access);
      localStorage.setItem("refresh_token", refresh);

      // Step 3: Get logged-in user profile
      const profileResponse = await api.get("auth/profile/");

      const user = profileResponse.data;

      // Step 4: Store user information
      localStorage.setItem("user", JSON.stringify(user));

      // Step 5: Redirect according to role
      switch (user.role) {
        case "DONOR":
          navigate("/donor-dashboard");
          break;

        case "RECIPIENT":
          navigate("/recipient-dashboard");
          break;

        case "HOSPITAL":
          navigate("/hospital-dashboard");
          break;

        case "ADMIN":
          navigate("/admin-dashboard");
          break;

        default:
          localStorage.removeItem("access_token");
          localStorage.removeItem("refresh_token");
          localStorage.removeItem("user");

          setError("Invalid user role. Please contact the administrator.");
      }
    } catch (err) {
      // Log exact error for debugging
      console.error("Login error:", err);
      console.error("API response:", err.response?.data);

      localStorage.removeItem("access_token");
      localStorage.removeItem("refresh_token");
      localStorage.removeItem("user");

      if (err.response) {
        setError(
          `Server error (${err.response.status}): ${
            JSON.stringify(err.response.data)
          }`
        );
      } else if (err.request) {
        setError(
          "Cannot reach the backend server. Please check Django."
        );
      } else {
        setError(err.message || "Something went wrong.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid bg-white lg:grid-cols-2">

      {/* Brand Panel */}

      <aside className="hidden lg:flex flex-col justify-between bg-gradient-to-br from-sky-900 via-sky-800 to-teal-700 p-12 text-white">

        <Logo />

        <div>
          <h1 className="max-w-md text-4xl font-bold leading-tight">
            Smart Organ Donation & Transplant Management
          </h1>

          <ul className="mt-8 space-y-4">
            {highlights.map((item) => (
              <li
                key={item}
                className="flex items-center gap-3 text-sky-50"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/15 text-sm">
                  ✓
                </span>

                {item}
              </li>
            ))}
          </ul>
        </div>

        <p className="text-sm text-sky-200">
          One donor can save many lives.
        </p>

      </aside>

      {/* Login Form */}

      <main className="flex items-center justify-center px-6 py-12">

        <div className="w-full max-w-sm">

          <Logo className="mb-10 text-sky-800 lg:hidden" />

          <h2 className="text-3xl font-bold text-slate-900">
            Sign in
          </h2>

          <p className="mt-2 text-slate-500">
            Access your LifeLink account
          </p>

          <form
            onSubmit={handleSubmit}
            className="mt-8 space-y-5"
            autoComplete="off"
          >

            {/* Username */}

            <div>
              <label
                htmlFor="username"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Username
              </label>

              <input
                id="username"
                name="username"
                type="text"
                placeholder="Enter your username"
                value={formData.username}
                onChange={handleChange}
                autoComplete="username"
                autoCapitalize="none"
                spellCheck="false"
                className={fieldClass}
                required
              />
            </div>

            {/* Password */}

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Password
              </label>

              <input
                id="password"
                name="password"
                type="password"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
                autoComplete="current-password"
                className={fieldClass}
                required
              />
            </div>

            {/* Error Message */}

            {error && (
              <p className="rounded-md bg-red-50 p-3 text-sm text-red-700 break-words">
                {error}
              </p>
            )}

            {/* Login Button */}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-md bg-sky-700 py-3 font-semibold text-white transition hover:bg-sky-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Signing in..." : "Login"}
            </button>

          </form>

          {/* Register Link */}

          <p className="mt-8 border-t border-slate-200 pt-6 text-center text-sm text-slate-500">

            Don't have an account?{" "}

            <Link
              to="/register"
              className="font-semibold text-sky-700 hover:underline"
            >
              Register
            </Link>

          </p>

        </div>

      </main>

    </div>
  );
}

export default Login;
