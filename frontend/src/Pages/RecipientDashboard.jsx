
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Heart,
  MapPin,
  Phone,
  Save,
  FileText,
  Upload,
  ClipboardList,
  LogOut,
} from "lucide-react";
import api from "../services/api";

const initialProfile = {
  phone_number: "",
  city: "",
  organ_required: "KIDNEY",
};

const organs = [
  "KIDNEY",
  "LIVER",
  "HEART",
  "LUNGS",
  "PANCREAS",
  "OTHER",
];

function getUser() {
  try {
    return JSON.parse(localStorage.getItem("user")) || {};
  } catch {
    return {};
  }
}

function RecipientDashboard() {
  const navigate = useNavigate();
  const user = getUser();

  const [profile, setProfile] = useState(null);
  const [formData, setFormData] = useState(initialProfile);
  const [requests, setRequests] = useState([]);
  const [documents, setDocuments] = useState([]);

  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [selectedFile, setSelectedFile] = useState(null);
  const [documentTitle, setDocumentTitle] = useState("");
  const [requestOrgan, setRequestOrgan] = useState("KIDNEY");
  const [requestNotes, setRequestNotes] = useState("");

  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (
      !localStorage.getItem("access_token") ||
      user.role !== "RECIPIENT"
    ) {
      navigate("/login", { replace: true });
      return;
    }

    loadDashboard();
  }, [navigate, user.role]);

  const loadDashboard = async () => {
    setLoading(true);
    setError("");

    try {
      const profileResponse = await api.get("recipients/profile/");

      setProfile(profileResponse.data);

      setFormData({
        phone_number: profileResponse.data.phone_number || "",
        city: profileResponse.data.city || "",
        organ_required: profileResponse.data.organ_required || "KIDNEY",
      });

      setRequestOrgan(
        profileResponse.data.organ_required || "KIDNEY"
      );

      await Promise.all([
        loadRequests(),
        loadDocuments(),
      ]);

    } catch (err) {
      console.error("Recipient dashboard error:", err.response?.data || err);

      if (err.response?.status === 404) {
        setProfile(null);
        setEditing(true);
        setError("Please complete your recipient profile first.");
      } else if (err.response?.status === 401) {
        handleLogout();
      } else {
        setError("Unable to load recipient profile.");
      }
    } finally {
      setLoading(false);
    }
  };

  const loadRequests = async () => {
    const response = await api.get("recipients/requests/");
    setRequests(response.data.results || response.data);
  };

  const loadDocuments = async () => {
    const response = await api.get("recipients/documents/");
    setDocuments(response.data.results || response.data);
  };

  const handleProfileChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();

    setSaving(true);
    setError("");
    setMessage("");

    try {
      let response;

      if (profile) {
        response = await api.patch(
          "recipients/profile/",
          formData
        );
      } else {
        response = await api.post(
          "recipients/profile/",
          formData
        );
      }

      setProfile(response.data);
      setFormData({
        phone_number: response.data.phone_number || "",
        city: response.data.city || "",
        organ_required: response.data.organ_required || "KIDNEY",
      });

      setEditing(false);
      setMessage("Recipient profile saved successfully.");

    } catch (err) {
      console.error("Profile save error:", err.response?.data || err);
      setError(
        JSON.stringify(err.response?.data || "Unable to save profile.")
      );
    } finally {
      setSaving(false);
    }
  };

  const handleRequestSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      await api.post("recipients/requests/", {
        organ_required: requestOrgan,
        notes: requestNotes,
      });

      setRequestNotes("");
      setMessage("Organ request submitted successfully.");
      await loadRequests();

    } catch (err) {
      console.error("Request error:", err.response?.data || err);
      setError(
        JSON.stringify(err.response?.data || "Unable to submit request.")
      );
    }
  };

  const handleDocumentUpload = async (e) => {
    e.preventDefault();

    if (!selectedFile || !documentTitle.trim()) {
      setError("Please enter a document title and select a file.");
      return;
    }

    const data = new FormData();
    data.append("title", documentTitle);
    data.append("file", selectedFile);

    setUploading(true);
    setError("");
    setMessage("");

    try {
      await api.post("recipients/documents/", data, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      setDocumentTitle("");
      setSelectedFile(null);
      e.target.reset();

      setMessage("Document uploaded successfully.");
      await loadDocuments();

    } catch (err) {
      console.error("Document upload error:", err.response?.data || err);
      setError(
        JSON.stringify(err.response?.data || "Unable to upload document.")
      );
    } finally {
      setUploading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("user");

    navigate("/login", { replace: true });
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100">
        <p className="text-slate-600">Loading recipient dashboard...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100">

      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-sky-700">
              <Heart className="text-white" />
            </span>
            <span className="text-2xl font-bold text-slate-900">
              LifeLink
            </span>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:text-sky-700"
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8">

        <section className="rounded-xl bg-gradient-to-br from-sky-900 via-sky-800 to-teal-700 p-8 text-white">
          <p className="text-sm text-sky-200">Recipient Dashboard</p>
          <h1 className="mt-1 text-3xl font-bold">
            Welcome, {user.username || "Recipient"}
          </h1>
          <p className="mt-2 text-sky-50">
            Your journey deserves care, support and transparency.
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

        {/* Recipient Profile */}
        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">
                Recipient Profile
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Manage your contact details and organ requirement.
              </p>
            </div>

            {profile && !editing && (
              <button
                onClick={() => setEditing(true)}
                className="rounded-md bg-sky-700 px-5 py-2 text-sm font-semibold text-white"
              >
                Edit Profile
              </button>
            )}
          </div>

          {editing ? (
            <form onSubmit={handleProfileSubmit} className="space-y-5">
              <div className="grid gap-5 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    name="phone_number"
                    value={formData.phone_number}
                    onChange={handleProfileChange}
                    className="w-full rounded-lg border border-slate-300 px-4 py-3"
                    placeholder="Enter phone number"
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
                    onChange={handleProfileChange}
                    className="w-full rounded-lg border border-slate-300 px-4 py-3"
                    placeholder="Enter city"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Organ Required
                </label>
                <select
                  name="organ_required"
                  value={formData.organ_required}
                  onChange={handleProfileChange}
                  className="w-full rounded-lg border border-slate-300 px-4 py-3"
                >
                  {organs.map((organ) => (
                    <option key={organ} value={organ}>
                      {organ}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-2 rounded-lg bg-sky-700 px-6 py-3 font-semibold text-white disabled:opacity-50"
                >
                  <Save size={18} />
                  {saving ? "Saving..." : "Save Profile"}
                </button>

                {profile && (
                  <button
                    type="button"
                    onClick={() => {
                      setFormData({
                        phone_number: profile.phone_number || "",
                        city: profile.city || "",
                        organ_required: profile.organ_required || "KIDNEY",
                      });
                      setEditing(false);
                      setError("");
                    }}
                    className="rounded-lg border border-slate-300 px-6 py-3 font-semibold text-slate-700"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          ) : (
            <div className="grid gap-6 md:grid-cols-3">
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

              <div className="flex items-center gap-3">
                <Heart className="text-sky-700" />
                <div>
                  <p className="text-sm text-slate-500">Organ Required</p>
                  <p className="font-semibold text-slate-800">
                    {profile?.organ_required || "Not selected"}
                  </p>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Organ Requests */}
        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="mb-5 flex items-center gap-3">
            <ClipboardList className="text-sky-700" />
            <div>
              <h2 className="text-xl font-semibold text-slate-900">
                Organ Requests
              </h2>
              <p className="text-sm text-slate-500">
                Submit and track your requests.
              </p>
            </div>
          </div>

          <form onSubmit={handleRequestSubmit} className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Organ Required
              </label>
              <select
                value={requestOrgan}
                onChange={(e) => setRequestOrgan(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-4 py-3"
              >
                {organs.map((organ) => (
                  <option key={organ} value={organ}>
                    {organ}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Notes (Optional)
              </label>
              <textarea
                value={requestNotes}
                onChange={(e) => setRequestNotes(e.target.value)}
                rows="3"
                placeholder="Add a short note for demonstration purposes..."
                className="w-full rounded-lg border border-slate-300 px-4 py-3"
              />
            </div>

            <button
              type="submit"
              disabled={!profile}
              className="rounded-lg bg-sky-700 px-6 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              Submit Organ Request
            </button>
          </form>

          <div className="mt-6">
            <h3 className="mb-3 font-semibold text-slate-800">
              My Requests
            </h3>

            {requests.length === 0 ? (
              <p className="text-sm text-slate-500">
                No requests submitted yet.
              </p>
            ) : (
              <div className="space-y-3">
                {requests.map((request) => (
                  <div
                    key={request.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 p-4"
                  >
                    <div>
                      <p className="font-semibold text-slate-800">
                        {request.organ_required}
                      </p>
                      <p className="text-sm text-slate-500">
                        {request.notes || "No additional notes"}
                      </p>
                    </div>

                    <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
                      {request.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Medical Documents */}
        <section className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="mb-5 flex items-center gap-3">
            <FileText className="text-sky-700" />
            <div>
              <h2 className="text-xl font-semibold text-slate-900">
                Medical Documents
              </h2>
              <p className="text-sm text-slate-500">
                Upload PDF, JPG, JPEG or PNG files (maximum 5 MB).
              </p>
            </div>
          </div>

          <form onSubmit={handleDocumentUpload} className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Document Title
              </label>
              <input
                type="text"
                value={documentTitle}
                onChange={(e) => setDocumentTitle(e.target.value)}
                placeholder="Example: Sample Medical Report"
                className="w-full rounded-lg border border-slate-300 px-4 py-3"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Select Document
              </label>
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={(e) => setSelectedFile(e.target.files[0])}
                className="w-full rounded-lg border border-slate-300 px-4 py-3"
              />
            </div>

            <button
              type="submit"
              disabled={uploading || !profile}
              className="flex items-center gap-2 rounded-lg bg-sky-700 px-6 py-3 font-semibold text-white disabled:opacity-50"
            >
              <Upload size={18} />
              {uploading ? "Uploading..." : "Upload Document"}
            </button>
          </form>

          <div className="mt-6">
            <h3 className="mb-3 font-semibold text-slate-800">
              Uploaded Documents
            </h3>

            {documents.length === 0 ? (
              <p className="text-sm text-slate-500">
                No documents uploaded yet.
              </p>
            ) : (
              <div className="space-y-3">
                {documents.map((document) => (
                  <div
                    key={document.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 p-4"
                  >
                    <div>
                      <p className="font-semibold text-slate-800">
                        {document.title}
                      </p>
                      <p className="text-xs text-slate-500">
                        Uploaded: {new Date(document.uploaded_at).toLocaleDateString()}
                      </p>
                    </div>

                    {document.file && (
                      <a
                        href={
                          document.file.startsWith("http")
                            ? document.file
                            : `http://127.0.0.1:8000${document.file}`
                        }
                        target="_blank"
                        rel="noreferrer"
                        className="text-sm font-semibold text-sky-700 hover:underline"
                      >
                        View Document
                      </a>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        <p className="text-center text-xs text-slate-400">
          LifeLink Portfolio Project | Demonstration Only
        </p>

      </main>
    </div>
  );
}

export default RecipientDashboard;
