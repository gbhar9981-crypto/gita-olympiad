import React, { useEffect, useState } from "react";
import { Download, Trash2, Eye, LogOut, Settings, Users, X } from "lucide-react";
import FormBuilder from "./FormBuilder";

export default function AdminDashboard({ config, onConfigUpdated }) {
  const [token, setToken] = useState(localStorage.getItem("admin_token") || "");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [tab, setTab] = useState("submissions");
  const [registrations, setRegistrations] = useState([]);
  const [search, setSearch] = useState("");
  const [previewImg, setPreviewImg] = useState(null);

  const fetchRegistrations = async (authToken) => {
    const res = await fetch("/api/admin/registrations", {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    if (res.status === 401) {
      handleLogout();
      return;
    }
    const data = await res.json();
    setRegistrations(data);
  };

  useEffect(() => {
    if (token) fetchRegistrations(token);
  }, [token]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError("");
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    const data = await res.json();
    if (!res.ok) {
      setLoginError(data.detail || "Invalid password");
      return;
    }
    localStorage.setItem("admin_token", data.token);
    setToken(data.token);
    setPassword("");
  };

  const handleLogout = () => {
    localStorage.removeItem("admin_token");
    setToken("");
    setRegistrations([]);
  };

  const handleDelete = async (id) => {
    if (!confirm("Delete this registration permanently?")) return;
    await fetch(`/api/admin/registrations/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    fetchRegistrations(token);
  };

  const handleExportCsv = async () => {
    const res = await fetch("/api/admin/export", {
      headers: { Authorization: `Bearer ${token}` },
    });
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "gita_olympiad_registrations.csv";
    a.click();
  };

  if (!token) {
    return (
      <div className="max-w-sm mx-auto bg-white rounded-2xl shadow-sm border border-slate-200 p-6 mt-10">
        <h2 className="text-xl font-bold text-slate-900 mb-1">Admin Login</h2>
        <p className="text-sm text-slate-500 mb-4">
          Enter admin password to view students & edit the form.
        </p>
        {loginError && (
          <p className="text-sm text-red-600 bg-red-50 p-2 rounded-lg mb-3">
            {loginError}
          </p>
        )}
        <form onSubmit={handleLogin} className="space-y-3">
          <input
            type="password"
            required
            placeholder="Admin Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
          />
          <button
            type="submit"
            className="w-full py-2.5 bg-slate-900 text-white font-medium rounded-xl hover:bg-slate-800 transition text-sm"
          >
            Login
          </button>
        </form>
      </div>
    );
  }

  const filtered = registrations.filter((r) =>
    JSON.stringify(r.data).toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setTab("submissions")}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition ${
              tab === "submissions"
                ? "bg-orange-600 text-white"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <Users className="w-4 h-4" /> Students ({registrations.length})
          </button>
          <button
            onClick={() => setTab("builder")}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition ${
              tab === "builder"
                ? "bg-orange-600 text-white"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <Settings className="w-4 h-4" /> Edit Form
          </button>
        </div>

        <button
          onClick={handleLogout}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-sm text-slate-600 hover:text-red-600"
        >
          <LogOut className="w-4 h-4" /> Logout
        </button>
      </div>

      {tab === "builder" ? (
        <FormBuilder config={config} token={token} onSaved={onConfigUpdated} />
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            <input
              type="text"
              placeholder="Search student, school, phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="rounded-xl border border-slate-300 px-3.5 py-2 text-sm sm:w-72"
            />
            <button
              onClick={handleExportCsv}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-xl"
            >
              <Download className="w-4 h-4" /> Export CSV
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-600 text-xs uppercase border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Date</th>
                  {config.fields.map((f) => (
                    <th key={f.id} className="px-4 py-3 whitespace-nowrap">
                      {f.label}
                    </th>
                  ))}
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.length === 0 ? (
                  <tr>
                    <td
                      colSpan={config.fields.length + 3}
                      className="px-4 py-10 text-center text-slate-400"
                    >
                      No registrations found.
                    </td>
                  </tr>
                ) : (
                  filtered.map((reg) => (
                    <tr key={reg.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-medium">#{reg.id}</td>
                      <td className="px-4 py-3 whitespace-nowrap text-xs text-slate-500">
                        {reg.submitted_at}
                      </td>
                      {config.fields.map((f) => (
                        <td key={f.id} className="px-4 py-3 whitespace-nowrap">
                          {reg.data[f.id] || "-"}
                        </td>
                      ))}
                      <td className="px-4 py-3 text-right whitespace-nowrap space-x-2">
                        <button
                          onClick={() => setPreviewImg(reg.screenshot_url)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 bg-orange-50 text-orange-700 rounded-lg text-xs font-medium hover:bg-orange-100"
                        >
                          <Eye className="w-3.5 h-3.5" /> Receipt
                        </button>
                        <button
                          onClick={() => handleDelete(reg.id)}
                          className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Screenshot Preview Modal */}
      {previewImg && (
        <div
          className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4"
          onClick={() => setPreviewImg(null)}
        >
          <div
            className="bg-white rounded-2xl p-3 max-w-lg w-full relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setPreviewImg(null)}
              className="absolute top-3 right-3 p-1.5 bg-slate-100 rounded-full hover:bg-slate-200"
            >
              <X className="w-5 h-5" />
            </button>
            <h4 className="font-semibold text-slate-800 mb-2 px-1">
              Payment Screenshot
            </h4>
            <img
              src={previewImg}
              alt="Payment Screenshot"
              className="w-full max-h-[75vh] object-contain rounded-xl border border-slate-200"
            />
          </div>
        </div>
      )}
    </div>
  );
}