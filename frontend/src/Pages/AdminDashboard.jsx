
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Users,
  Heart,
  Hospital,
  UserRound,
  CheckCircle,
  Clock,
  XCircle,
  RefreshCw,
  LogOut,
  ShieldCheck,
  FileText,
  ExternalLink,
} from "lucide-react";
import api from "../services/api";

function AdminDashboard() {
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [hospitals, setHospitals] = useState([]);
  const [requests, setRequests] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [documentNotes, setDocumentNotes] = useState({});

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState("");

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const [
        statsResponse,
        hospitalsResponse,
        requestsResponse,
        documentsResponse,
      ] = await Promise.all([
        api.get("admin/dashboard/"),
        api.get("admin/hospitals/"),
        api.get("admin/recipient-requests/"),
        api.get("admin/documents/"),
      ]);

      setStats(statsResponse.data);
      setHospitals(hospitalsResponse.data);
      setRequests(requestsResponse.data);
      setDocuments(documentsResponse.data);

      setDocumentNotes((previous) => {
        const updated = { ...previous };

        documentsResponse.data.forEach((document) => {
          if (updated[document.id] === undefined) {
            updated[document.id] = document.admin_notes || "";
          }
        });

        return updated;
      });
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        err.response?.data?.error ||
        "Unable to load admin dashboard."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const storedUser = localStorage.getItem("user");

    if (!localStorage.getItem("access_token") || !storedUser) {
      navigate("/login");
      return;
    }

    try {
      const user = JSON.parse(storedUser);

      if (user.role !== "ADMIN") {
        navigate("/login");
        return;
      }

      fetchDashboard();
    } catch {
      navigate("/login");
    }
  }, [navigate]);

  const updateHospitalStatus = async (id, status) => {
    try {
      setActionLoading(`hospital-${id}`);
      setError("");

      await api.patch(`admin/hospitals/${id}/verification/`, {
        verification_status: status,
      });

      await fetchDashboard();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        err.response?.data?.error ||
        "Unable to update hospital status."
      );
    } finally {
      setActionLoading("");
    }
  };

  const updateRequestStatus = async (id, status) => {
    try {
      setActionLoading(`request-${id}`);
      setError("");

      await api.patch(`admin/recipient-requests/${id}/status/`, {
        status,
      });

      await fetchDashboard();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        err.response?.data?.error ||
        "Unable to update request status."
      );
    } finally {
      setActionLoading("");
    }
  };

  // Admin document review
  const updateDocumentStatus = async (id, status) => {
    try {
      setActionLoading(`document-${id}`);
      setError("");

      await api.patch(`admin/documents/${id}/review/`, {
        review_status: status,
        admin_notes: documentNotes[id] || "",
      });

      await fetchDashboard();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        err.response?.data?.error ||
        "Unable to update document review."
      );
    } finally {
      setActionLoading("");
    }
  };

  const logout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const statCards = stats
    ? [
        {
          title: "Total Users",
          value: stats.total_users,
          icon: Users,
        },
        {
          title: "Donors",
          value: stats.total_donors,
          icon: Heart,
        },
        {
          title: "Recipients",
          value: stats.total_recipients,
          icon: UserRound,
        },
        {
          title: "Hospitals",
          value: stats.total_hospitals,
          icon: Hospital,
        },
        {
          title: "Pending Hospitals",
          value: stats.pending_hospitals,
          icon: Clock,
        },
        {
          title: "Verified Hospitals",
          value: stats.verified_hospitals,
          icon: CheckCircle,
        },
        {
          title: "Rejected Hospitals",
          value: stats.rejected_hospitals,
          icon: XCircle,
        },
      ]
    : [];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
        Loading Admin Dashboard...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white">

      {/* Navbar */}
      <nav className="border-b border-slate-800 bg-slate-900 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <ShieldCheck className="text-emerald-400" size={30} />
            <div>
              <h1 className="text-xl font-bold">LifeLink Admin</h1>
              <p className="text-xs text-slate-400">
                Administration Panel
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <button
              onClick={fetchDashboard}
              className="flex items-center gap-2 rounded-lg bg-slate-800 px-4 py-2 hover:bg-slate-700"
            >
              <RefreshCw size={16} />
              Refresh
            </button>

            <button
              onClick={logout}
              className="flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 hover:bg-red-700"
            >
              <LogOut size={16} />
              Logout
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto p-6">

        <div className="mb-8">
          <h2 className="text-3xl font-bold">Admin Dashboard</h2>
          <p className="mt-2 text-slate-400">
            Manage users, hospitals, recipient requests and documents.
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-red-300">
            {error}
          </div>
        )}

        {/* Statistics */}
        <section className="mb-10">
          <h3 className="mb-4 text-xl font-semibold">
            Platform Overview
          </h3>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {statCards.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="rounded-xl border border-slate-800 bg-slate-900 p-5"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-slate-400">
                      {item.title}
                    </p>
                    <Icon className="text-emerald-400" size={22} />
                  </div>

                  <p className="mt-3 text-3xl font-bold">
                    {item.value}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Hospital Management */}
        <section className="mb-10">
          <h3 className="mb-4 text-xl font-semibold">
            Hospital Verification
          </h3>

          {hospitals.length === 0 ? (
            <p className="rounded-xl bg-slate-900 p-5 text-slate-400">
              No hospital profiles found.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {hospitals.map((hospital) => (
                <div
                  key={hospital.id}
                  className="rounded-xl border border-slate-800 bg-slate-900 p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h4 className="text-lg font-semibold">
                        {hospital.hospital_name}
                      </h4>
                      <p className="text-sm text-slate-400">
                        @{hospital.username} · {hospital.city}
                      </p>
                    </div>

                    <span className="rounded-full bg-slate-800 px-3 py-1 text-xs">
                      {hospital.verification_status}
                    </span>
                  </div>

                  <div className="mt-4 space-y-2 text-sm text-slate-300">
                    <p>Registration: {hospital.registration_number || "Not provided"}</p>
                    <p>Email: {hospital.email}</p>
                    <p>Phone: {hospital.phone_number}</p>
                    <p>Address: {hospital.address}</p>
                  </div>

                  {hospital.verification_status === "PENDING" && (
                    <div className="mt-5 flex gap-3">
                      <button
                        disabled={actionLoading === `hospital-${hospital.id}`}
                        onClick={() =>
                          updateHospitalStatus(hospital.id, "VERIFIED")
                        }
                        className="rounded-lg bg-emerald-600 px-4 py-2 text-sm hover:bg-emerald-700 disabled:opacity-50"
                      >
                        Verify
                      </button>

                      <button
                        disabled={actionLoading === `hospital-${hospital.id}`}
                        onClick={() =>
                          updateHospitalStatus(hospital.id, "REJECTED")
                        }
                        className="rounded-lg bg-red-600 px-4 py-2 text-sm hover:bg-red-700 disabled:opacity-50"
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Recipient Requests */}
        <section className="mb-10">
          <h3 className="mb-4 text-xl font-semibold">
            Recipient Request Management
          </h3>

          {requests.length === 0 ? (
            <p className="rounded-xl bg-slate-900 p-5 text-slate-400">
              No recipient requests found.
            </p>
          ) : (
            <div className="space-y-4">
              {requests.map((request) => (
                <div
                  key={request.id}
                  className="rounded-xl border border-slate-800 bg-slate-900 p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h4 className="font-semibold">
                        {request.organ_required} Request
                      </h4>

                      <p className="mt-1 text-sm text-slate-400">
                        Recipient: {request.username}
                      </p>
                    </div>

                    <span className="rounded-full bg-slate-800 px-3 py-1 text-xs">
                      {request.status}
                    </span>
                  </div>

                  <div className="mt-4 space-y-2 text-sm text-slate-300">
                    <p>City: {request.city || "Not provided"}</p>
                    <p>Phone: {request.phone_number || "Not provided"}</p>
                    <p>Notes: {request.notes || "No notes"}</p>
                  </div>

                  {request.status !== "APPROVED" &&
                    request.status !== "REJECTED" && (
                      <div className="mt-5 flex flex-wrap gap-3">
                        {request.status === "PENDING" && (
                          <button
                            disabled={actionLoading === `request-${request.id}`}
                            onClick={() =>
                              updateRequestStatus(request.id, "UNDER_REVIEW")
                            }
                            className="rounded-lg bg-blue-600 px-4 py-2 text-sm hover:bg-blue-700 disabled:opacity-50"
                          >
                            Review
                          </button>
                        )}

                        <button
                          disabled={actionLoading === `request-${request.id}`}
                          onClick={() =>
                            updateRequestStatus(request.id, "APPROVED")
                          }
                          className="rounded-lg bg-emerald-600 px-4 py-2 text-sm hover:bg-emerald-700 disabled:opacity-50"
                        >
                          Approve
                        </button>

                        <button
                          disabled={actionLoading === `request-${request.id}`}
                          onClick={() =>
                            updateRequestStatus(request.id, "REJECTED")
                          }
                          className="rounded-lg bg-red-600 px-4 py-2 text-sm hover:bg-red-700 disabled:opacity-50"
                        >
                          Reject
                        </button>
                      </div>
                    )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Document Management */}
        <section className="mb-10">
          <div className="mb-4 flex items-center gap-3">
            <FileText className="text-emerald-400" size={24} />
            <h3 className="text-xl font-semibold">
              Document Management
            </h3>
          </div>

          {documents.length === 0 ? (
            <p className="rounded-xl bg-slate-900 p-5 text-slate-400">
              No recipient documents uploaded yet.
            </p>
          ) : (
            <div className="space-y-4">
              {documents.map((document) => (
                <div
                  key={document.id}
                  className="rounded-xl border border-slate-800 bg-slate-900 p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h4 className="text-lg font-semibold">
                        {document.title}
                      </h4>

                      <p className="mt-1 text-sm text-slate-400">
                        Recipient: @{document.username}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        Uploaded:{" "}
                        {document.uploaded_at
                          ? new Date(document.uploaded_at).toLocaleString()
                          : "Not available"}
                      </p>
                    </div>

                    <span className="rounded-full bg-slate-800 px-3 py-1 text-xs">
                      {document.review_status}
                    </span>
                  </div>

                  {document.file_url && (
                    <a
                      href={document.file_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-flex items-center gap-2 text-sm text-emerald-400 hover:text-emerald-300"
                    >
                      <ExternalLink size={16} />
                      View Document
                    </a>
                  )}

                  <div className="mt-5">
                    <label className="mb-2 block text-sm font-medium text-slate-300">
                      Admin Review Notes
                    </label>

                    <textarea
                      value={documentNotes[document.id] ?? ""}
                      onChange={(e) =>
                        setDocumentNotes((previous) => ({
                          ...previous,
                          [document.id]: e.target.value,
                        }))
                      }
                      placeholder="Enter review notes..."
                      rows={3}
                      className="w-full rounded-lg border border-slate-700 bg-slate-950 p-3 text-sm text-white outline-none focus:border-emerald-500"
                    />
                  </div>

                  {document.review_status === "PENDING" && (
                    <div className="mt-4 flex flex-wrap gap-3">
                      <button
                        disabled={actionLoading === `document-${document.id}`}
                        onClick={() =>
                          updateDocumentStatus(document.id, "REVIEWED")
                        }
                        className="rounded-lg bg-emerald-600 px-4 py-2 text-sm hover:bg-emerald-700 disabled:opacity-50"
                      >
                        Mark as Reviewed
                      </button>

                      <button
                        disabled={actionLoading === `document-${document.id}`}
                        onClick={() =>
                          updateDocumentStatus(document.id, "REJECTED")
                        }
                        className="rounded-lg bg-red-600 px-4 py-2 text-sm hover:bg-red-700 disabled:opacity-50"
                      >
                        Reject Document
                      </button>
                    </div>
                  )}

                  {document.review_status !== "PENDING" && (
                    <p className="mt-4 text-sm text-slate-400">
                      This document has already been reviewed.
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

      </main>
    </div>
  );
}

export default AdminDashboard;
