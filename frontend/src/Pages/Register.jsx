
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";

const fieldClass =
  "w-full rounded-md border border-slate-300 bg-white px-4 py-3 text-slate-800 placeholder-slate-400 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-100";

const labelClass = "mb-2 block text-sm font-medium text-slate-700";

const accountTypes = [
  { value: "DONOR", title: "Donor" },
  { value: "RECIPIENT", title: "Recipient" },
  { value: "HOSPITAL", title: "Hospital" },
];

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

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    role: "DONOR",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      await api.post("auth/register/", formData);

      setSuccess(
        "Account created successfully! Redirecting to login..."
      );

      setTimeout(() => {
        navigate("/login");
      }, 1500);

    } catch (err) {
      const data = err.response?.data;

      if (data) {
        setError(
          Object.entries(data)
            .map(([field, messages]) =>
              `${field}: ${
                Array.isArray(messages)
                  ? messages.join(", ")
                  : messages
              }`
            )
            .join(" | ")
        );
      } else {
        setError(
          "Unable to connect to the server. Please try again."
        );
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
            Join our organ donation community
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

      {/* Registration Form */}

      <main className="flex items-center justify-center px-6 py-12">

        <div className="w-full max-w-sm">

          <Logo className="mb-10 text-sky-800 lg:hidden" />

          <h2 className="text-3xl font-bold text-slate-900">
            Create account
          </h2>

          <p className="mt-2 text-slate-500">
            Register to start using LifeLink
          </p>

          <form
            onSubmit={handleSubmit}
            className="mt-8 space-y-5"
            autoComplete="off"
          >

            {/* Account Type */}

            <fieldset>
              <legend className={labelClass}>
                Account type
              </legend>

              <div className="grid grid-cols-3 gap-2">

                {accountTypes.map((type) => (
                  <label
                    key={type.value}
                    className="cursor-pointer"
                  >
                    <input
                      type="radio"
                      name="role"
                      value={type.value}
                      checked={formData.role === type.value}
                      onChange={handleChange}
                      className="peer sr-only"
                    />

                    <span className="block rounded-md border border-slate-300 py-2.5 text-center text-sm font-semibold text-slate-600 transition hover:border-sky-500 peer-checked:border-sky-700 peer-checked:bg-sky-50 peer-checked:text-sky-800 peer-focus-visible:ring-2 peer-focus-visible:ring-sky-400">
                      {type.title}
                    </span>

                  </label>
                ))}

              </div>
            </fieldset>

            {/* Username */}

            <div>
              <label
                htmlFor="username"
                className={labelClass}
              >
                Username
              </label>

              <input
                id="username"
                name="username"
                type="text"
                placeholder="Enter a username"
                value={formData.username}
                onChange={handleChange}
                autoComplete="off"
                className={fieldClass}
                required
              />
            </div>

            {/* Email */}

            <div>
              <label
                htmlFor="email"
                className={labelClass}
              >
                Email address
              </label>

              <input
                id="email"
                name="email"
                type="email"
                placeholder="name@example.com"
                value={formData.email}
                onChange={handleChange}
                autoComplete="off"
                className={fieldClass}
                required
              />
            </div>

            {/* Password */}

            <div>
              <label
                htmlFor="password"
                className={labelClass}
              >
                Password
              </label>

              <input
                id="password"
                name="password"
                type="password"
                placeholder="Create a password"
                value={formData.password}
                onChange={handleChange}
                autoComplete="new-password"
                className={fieldClass}
                minLength={8}
                required
              />
            </div>

            {/* Error Message */}

            {error && (
              <p className="text-sm text-red-600">
                {error}
              </p>
            )}

            {/* Success Message */}

            {success && (
              <p className="text-sm text-green-600">
                {success}
              </p>
            )}

            {/* Submit Button */}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-md bg-sky-700 py-3 font-semibold text-white transition hover:bg-sky-800 disabled:opacity-50"
            >
              {loading
                ? "Creating Account..."
                : "Create Account"}
            </button>

          </form>

          {/* Login Link */}

          <p className="mt-8 border-t border-slate-200 pt-6 text-center text-sm text-slate-500">

            Already have an account?{" "}

            <Link
              to="/login"
              className="font-semibold text-sky-700 hover:underline"
            >
              Login
            </Link>

          </p>

        </div>

      </main>

    </div>
  );
}

export default Register;
