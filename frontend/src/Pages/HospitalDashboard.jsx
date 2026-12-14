
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Building2,
  Phone,
  MapPin,
  Mail,
  Save,
  ShieldCheck,
  LogOut,
  FileText,
} from "lucide-react";
import api from "../services/api";

const initialForm = {
  hospital_name: "",
  registration_number: "",
  phone_number: "",
  email: "",
  address: "",
  city: "",
};

function getUser() {
  try {
    return JSON.parse(localStorage.getItem("user")) || {};
  } catch {
    return {};
  }
}

function HospitalDashboard() {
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
    if (
      !localStorage.getItem("access_token") ||
      user.role !== "HOSPITAL"
    ) {
      navigate("/login", { replace: true });
      return;
    }

    fetchHospitalProfile();
  }, [navigate, user.role]);

  const fetchHospitalProfile = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get("hospitals/profile/");

      setProfile(response.data);

      setFormData({
        hospital_name: response.data.hospital_name || "",
        registration_number: response.data.registration_number || "",
        phone_number: response.data.phone_number || "",
        email: response.data.email || "",
        address: response.data.address || "",
        city: response.data.city || "",
      });

      setEditing(false);

    } catch (err) {
      console.error(
        "Hospital profile error:",
        err.response?.data || err
      );

      if (err.response?.status === 404) {
        setProfile(null);
        setEditing(true);
        setError("Please complete your hospital profile.");
      } else if (err.response?.status === 401) {
        handleLogout();
      } else {
        setError("Unable to load hospital profile.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setSaving(true);
    setError("");
    setMessage("");

    try {
      let response;

      if (profile) {
        response = await api.patch(
          "hospitals/profile/",
          formData
        );
      } else {
        response = await api.post(
          "hospitals/profile/",
          formData
        );
      }

      setProfile(response.data);

      setFormData({
        hospital_name: response.data.hospital_name || "",
        registration_number: response.data.registration_number || "",
        phone_number: response.data.phone_number || "",
        email: response.data.email || "",
        address: response.data.address || "",
        city: response.data.city || "",
      });

      setEditing(false);
      setMessage("Hospital profile saved successfully.");

    } catch (err) {
      console.error(
        "Hospital profile save error:",
        err.response?.data || err
      );

      setError(
        JSON.stringify(
          err.response?.data || "Unable to save hospital profile."
        )
      );
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      hospital_name: profile?.hospital_name || "",
      registration_number: profile?.registration_number || "",
      phone_number: profile?.phone_number || "",
      email: profile?.email || "",
      address: profile?.address || "",
      city: profile?.city || "",
    });

    setEditing(false);
    setError("");
    setMessage("");
  };

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("user");

    navigate("/login", { replace: true });
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case "VERIFIED":
        return "bg-green-100 text-green-700";
      case "REJECTED":
        return "bg-red-100 text-red-700";
      default:
        return "bg-amber-100 text-amber-700";
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100">
        <p className="text-slate-600">
          Loading hospital dashboard...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100">

      {/* Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">

          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-sky-700">
              <Building2 className="text-white" />
            </span>

            <span className="text-2xl font-bold text-slate-900">
              LifeLink
            </span>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:border-sky-700 hover:text-sky-700"
          >
            <LogOut size={16} />
            Logout
          </button>

        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8">

        {/* Welcome */}
        <section className="rounded-xl bg-gradient-to-br from-sky-900 via-sky-800 to-teal-700 p-8 text-white">

          <p className="text-sm text-sky-200">
            Hospital Dashboard
          </p>

          <h1 className="mt-1 text-3xl font-bold">
            Welcome, {user.username || "Hospital"}
          </h1>

          <p className="mt-2 text-sky-50">
            Manage your hospital information and verification status.
          </p>

        </section>

        {message && (
          <p className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
            {message}
          </p>
        )}

        {error && (
          <p className="break-words rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}

        {/* Verification Status */}
        <section className="rounded-xl border border-slate-200 bg-white p-6">

          <div className="flex items-center gap-3">
            <ShieldCheck className="text-sky-700" size={28} />

            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                Hospital Verification
              </h2>

              <p className="text-sm text-slate-500">
                Your hospital account verification status.
              </p>
            </div>
          </div>

          <div className="mt-5">
            {profile ? (
              <>
                <span
                  className={`inline-flex rounded-full px-4 py-2 text-sm font-semibold ${getStatusStyle(
                    profile.verification_status
                  )}`}
                >
                  {profile.verification_status || "PENDING"}
                </span>

                <p className="mt-3 text-sm text-slate-500">
                  {profile.verification_status === "VERIFIED"
                    ? "Your hospital profile has been verified by the administrator."
                    : profile.verification_status === "REJECTED"
                    ? "Your hospital profile was rejected. Please contact the administrator for further information."
                    : "Your hospital profile is waiting for administrator verification."}
                </p>
              </>
            ) : (
              <p className="text-sm text-slate-500">
                Complete your hospital profile to begin the verification process.
              </p>
            )}
          </div>

        </section>

        {/* Hospital Profile */}
        <section className="rounded-xl border border-slate-200 bg-white p-6">

          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">

            <div>
              <h2 className="text-xl font-semibold text-slate-900">
                Hospital Profile
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Manage your hospital registration and contact details.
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

          {editing ? (

            <form onSubmit={handleSubmit} className="space-y-5">

              <div className="grid gap-5 md:grid-cols-2">

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Hospital Name
                  </label>

                  <input
                    type="text"
                    name="hospital_name"
                    value={formData.hospital_name}
                    onChange={handleChange}
                    required
                    placeholder="Enter hospital name"
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-sky-600"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Registration Number
                  </label>

                  <input
                    type="text"
                    name="registration_number"
                    value={formData.registration_number}
                    onChange={handleChange}
                    placeholder="Enter registration number"
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-sky-600"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Phone Number
                  </label>

                  <input
                    type="tel"
                    name="phone_number"
                    value={formData.phone_number}
                    onChange={handleChange}
                    required
                    placeholder="Enter phone number"
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-sky-600"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Email
                  </label>

                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    placeholder="Enter hospital email"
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
                    required
                    placeholder="Enter city"
                    className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-sky-600"
                  />
                </div>

              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Hospital Address
                </label>

                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  required
                  rows="3"
                  placeholder="Enter complete hospital address"
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-sky-600"
                />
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
                <Building2 className="text-sky-700" />

                <div>
                  <p className="text-sm text-slate-500">
                    Hospital Name
                  </p>
                  <p className="font-semibold text-slate-800">
                    {profile?.hospital_name || "Not provided"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <FileText className="text-sky-700" />

                <div>
                  <p className="text-sm text-slate-500">
                    Registration Number
                  </p>
                  <p className="font-semibold text-slate-800">
                    {profile?.registration_number || "Not provided"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Phone className="text-sky-700" />

                <div>
                  <p className="text-sm text-slate-500">
                    Phone Number
                  </p>
                  <p className="font-semibold text-slate-800">
                    {profile?.phone_number || "Not provided"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Mail className="text-sky-700" />

                <div>
                  <p className="text-sm text-slate-500">
                    Email
                  </p>
                  <p className="break-all font-semibold text-slate-800">
                    {profile?.email || "Not provided"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <MapPin className="text-sky-700" />

                <div>
                  <p className="text-sm text-slate-500">
                    City
                  </p>
                  <p className="font-semibold text-slate-800">
                    {profile?.city || "Not provided"}
                  </p>
                </div>
              </div>

              <div className="md:col-span-2">
                <p className="text-sm text-slate-500">
                  Hospital Address
                </p>
                <p className="mt-1 font-semibold text-slate-800">
                  {profile?.address || "Not provided"}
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

export default HospitalDashboard;
