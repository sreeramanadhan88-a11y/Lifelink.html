
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Heart, MapPin, Phone, User, CheckCircle, Save } from "lucide-react";
import api from "../services/api";

const nextSteps = [
  { title: "Medical profile", text: "Complete your donor contact information." },
  { title: "Organ pledge", text: "Choose your donation preferences." },
  { title: "Verification", text: "Review and verification by authorized professionals." },
];

const availableOrgans = [
  "KIDNEY",
  "LIVER",
  "HEART",
  "LUNGS",
  "PANCREAS",
  "OTHER",
];

const initialForm = {
  phone_number: "",
  city: "",
  organs_willing_to_donate: [],
  consent_given: false,
};

function getUser() {
  try {
    return JSON.parse(localStorage.getItem("user")) || {};
  } catch {
    return {};
  }
}

function DonorDashboard() {
  const navigate = useNavigate();
  const user = getUser();

  const [profile, setProfile] = useState(null);
  const [formData, setFormData] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!localStorage.getItem("access_token")) {
      navigate("/login", { replace: true });
      return;
    }

    if (user.role !== "DONOR") {
      navigate("/login", { replace: true });
      return;
    }

    fetchDonorProfile();
  }, []);

  const fetchDonorProfile = async () => {
    try {
      const response = await api.get("donors/profile/");

      setProfile(response.data);

      setFormData({
        phone_number: response.data.phone_number || "",
        city: response.data.city || "",
        organs_willing_to_donate:
          response.data.organs_willing_to_donate || [],
        consent_given: response.data.consent_given || false,
      });

    } catch (err) {
      console.error("Profile loading error:", err.response?.data || err);

      if (err.response?.status === 404) {
        setProfile(null);
        setEditing(true);
      } else {
        setError("Unable to load donor profile.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, checked, type } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleOrganChange = (organ) => {
    setFormData((prev) => {
      const selected = prev.organs_willing_to_donate;

      return {
        ...prev,
        organs_willing_to_donate: selected.includes(organ)
          ? selected.filter((item) => item !== organ)
          : [...selected, organ],
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setSaving(true);
    setError("");
    setMessage("");

    try {
      let response;

      if (profile) {
        response = await api.patch("donors/profile/", formData);
      } else {
        response = await api.post("donors/profile/", formData);
      }

      setProfile(response.data);

      setFormData({
        phone_number: response.data.phone_number || "",
        city: response.data.city || "",
        organs_willing_to_donate:
          response.data.organs_willing_to_donate || [],
        consent_given: response.data.consent_given || false,
      });

      setEditing(false);
      setMessage("Donor profile saved successfully.");

    } catch (err) {
      console.error("Profile save error:", err.response?.data || err);

      setError(
        err.response?.data
          ? JSON.stringify(err.response.data)
          : "Unable to save profile. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("user");

    navigate("/login", { replace: true });
  };

  const handleCancel = () => {
    setFormData({
      phone_number: profile?.phone_number || "",
      city: profile?.city || "",
      organs_willing_to_donate:
        profile?.organs_willing_to_donate || [],
      consent_given: profile?.consent_given || false,
    });

    setEditing(false);
    setError("");
    setMessage("");
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100">
        <p className="text-slate-600">Loading donor dashboard...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100">

      {/* Top bar */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">

          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-sky-700">
              <svg viewBox="0 0 24 24" className="h-6 w-6 fill-white" aria-hidden="true">
                <path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z" />
              </svg>
            </span>

            <span className="text-2xl font-bold text-slate-900">
              LifeLink
            </span>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-sky-700 hover:text-sky-700"
          >
            Logout
          </button>

        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8">

        {/* Welcome banner */}
        <section className="rounded-xl bg-gradient-to-br from-sky-900 via-sky-800 to-teal-700 p-8 text-white">

          <p className="text-sm text-sky-200">
            Donor Dashboard
          </p>

          <h1 className="mt-1 text-3xl font-bold">
            Welcome, {user.username || "Donor"}
          </h1>

          <p className="mt-2 text-sky-50">
            One donor can save many lives.
          </p>

        </section>

        {/* Account details and next steps */}
        <div className="grid gap-6 lg:grid-cols-3">

          <section className="rounded-xl border border-slate-200 bg-white p-6">

            <h2 className="text-lg font-semibold text-slate-900">
              Account details
            </h2>

            <dl className="mt-4 space-y-4 text-sm">

              <div>
                <dt className="text-slate-500">Username</dt>
                <dd className="font-medium text-slate-800">
                  {user.username || "Not available"}
                </dd>
              </div>

              <div>
                <dt className="text-slate-500">Email</dt>
                <dd className="break-all font-medium text-slate-800">
                  {user.email || "Not available"}
                </dd>
              </div>

              <div>
                <dt className="text-slate-500">Account type</dt>
                <dd className="font-medium text-slate-800">
                  Donor
                </dd>
              </div>

            </dl>

          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-2">

            <h2 className="text-lg font-semibold text-slate-900">
              Your donor journey
            </h2>

            <ol className="mt-4 divide-y divide-slate-100">

              {nextSteps.map((step, index) => (
                <li key={step.title} className="flex items-center gap-4 py-4">

                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sky-50 font-semibold text-sky-800">
                    {index + 1}
                  </span>

                  <div>
                    <h3 className="font-semibold text-slate-800">
                      {step.title}
                    </h3>

                    <p className="text-sm text-slate-500">
                      {step.text}
                    </p>
                  </div>

                </li>
              ))}

            </ol>

          </section>

        </div>

        {/* Donor profile */}
        <section className="rounded-xl border border-slate-200 bg-white p-6">

          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">

            <div>
              <h2 className="text-xl font-semibold text-slate-900">
                Donor Profile
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Manage your contact information and donation preferences.
              </p>
            </div>

            {profile && !editing && (
              <button
                onClick={() => setEditing(true)}
                className="rounded-md bg-sky-700 px-5 py-2 text-sm font-semibold text-white hover:bg-sky-800"
              >
                Edit Profile
              </button>
            )}

          </div>

          {message && (
            <p className="mb-4 rounded-lg bg-green-50 p-3 text-sm text-green-700">
              {message}
            </p>
          )}

          {error && (
            <p className="mb-4 break-words rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          )}

          {editing ? (

            <form onSubmit={handleSubmit} className="space-y-6">

              <div className="grid gap-5 md:grid-cols-2">

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Phone Number
                  </label>

                  <input
                    type="tel"
                    name="phone_number"
                    value={formData.phone_number}
                    onChange={handleChange}
                    placeholder="Enter phone number"
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-sky-600"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    City
                  </label>

                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    placeholder="Enter your city"
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-sky-600"
                  />
                </div>

              </div>

              <div>

                <label className="mb-3 block text-sm font-semibold text-slate-700">
                  Organs Willing to Donate
                </label>

                <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">

                  {availableOrgans.map((organ) => (
                    <label
                      key={organ}
                      className="flex cursor-pointer items-center gap-3 rounded-lg border border-slate-200 p-3 hover:bg-sky-50"
                    >
                      <input
                        type="checkbox"
                        checked={formData.organs_willing_to_donate.includes(organ)}
                        onChange={() => handleOrganChange(organ)}
                        className="h-4 w-4 accent-sky-700"
                      />

                      <span className="text-sm font-medium text-slate-700">
                        {organ}
                      </span>

                    </label>
                  ))}

                </div>

              </div>

              <div className="rounded-lg bg-slate-50 p-4">

                <label className="flex items-start gap-3">

                  <input
                    type="checkbox"
                    name="consent_given"
                    checked={formData.consent_given}
                    onChange={handleChange}
                    className="mt-1 h-4 w-4 accent-sky-700"
                  />

                  <span className="text-sm text-slate-700">
                    I confirm these are my donation preferences for this
                    demonstration project. This checkbox is not legally
                    valid organ donation consent or registration.
                  </span>

                </label>

              </div>

              <div className="flex flex-wrap gap-3">

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-2 rounded-lg bg-sky-700 px-6 py-3 font-semibold text-white hover:bg-sky-800 disabled:opacity-50"
                >
                  <Save size={18} />
                  {saving ? "Saving..." : "Save Profile"}
                </button>

                {profile && (
                  <button
                    type="button"
                    onClick={handleCancel}
                    className="rounded-lg border border-slate-300 px-6 py-3 font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                )}

              </div>

            </form>

          ) : (

            <div className="grid gap-6 md:grid-cols-2">

              <div className="flex items-center gap-3">
                <Phone className="text-sky-700" />

                <div>
                  <p className="text-sm text-slate-500">Phone Number</p>
                  <p className="font-semibold text-slate-800">
                    {profile?.phone_number || "Not provided"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <MapPin className="text-sky-700" />

                <div>
                  <p className="text-sm text-slate-500">City</p>
                  <p className="font-semibold text-slate-800">
                    {profile?.city || "Not provided"}
                  </p>
                </div>
              </div>

              <div className="md:col-span-2">
                <p className="mb-3 text-sm text-slate-500">
                  Donation Preferences
                </p>

                <div className="flex flex-wrap gap-2">

                  {profile?.organs_willing_to_donate?.length ? (
                    profile.organs_willing_to_donate.map((organ) => (
                      <span
                        key={organ}
                        className="rounded-full bg-sky-100 px-4 py-2 text-sm font-medium text-sky-800"
                      >
                        {organ}
                      </span>
                    ))
                  ) : (
                    <p className="text-sm text-slate-500">
                      No organs selected.
                    </p>
                  )}

                </div>
              </div>

              <div className="md:col-span-2">
                <p className="text-sm text-slate-500">Consent Status</p>

                <p className="mt-1 flex items-center gap-2 font-semibold text-slate-800">
                  <CheckCircle
                    size={18}
                    className={profile?.consent_given ? "text-green-600" : "text-slate-400"}
                  />
                  {profile?.consent_given ? "Marked as given (demo)" : "Not given"}
                </p>
              </div>

            </div>

          )}

        </section>

        <p className="text-center text-xs text-slate-400">
          LifeLink Portfolio Project | Demonstration Only
        </p>

      </main>

    </div>
  );
}

export default DonorDashboard;
