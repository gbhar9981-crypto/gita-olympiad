import React, { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import {
  CheckCircle2,
  Copy,
  Upload,
  Smartphone,
  AlertCircle,
  Sparkles,
  BookOpen,
} from "lucide-react";

export default function RegistrationForm({ config }) {
  const [formData, setFormData] = useState({});
  const [screenshot, setScreenshot] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [successId, setSuccessId] = useState(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const upiLink = `upi://pay?pa=${encodeURIComponent(
    config.upi_id
  )}&pn=${encodeURIComponent("Gita Olympiad")}&am=${config.fee_amount}&cu=INR`;

  const handleCopyUpi = () => {
    navigator.clipboard.writeText(config.upi_id);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError("Screenshot must be less than 5MB.");
      return;
    }
    setError("");
    setScreenshot(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleChange = (id, value) => {
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!screenshot) {
      setError("Please upload your payment screenshot before submitting.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = new FormData();
      payload.append("form_data", JSON.stringify(formData));
      payload.append("screenshot", screenshot);

      const res = await fetch("/api/register", {
        method: "POST",
        body: payload,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "Submission failed");

      setSuccessId(data.id);
      setFormData({});
      setScreenshot(null);
      setPreviewUrl(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (successId) {
    return (
      <div className="max-w-xl mx-auto bg-white rounded-3xl shadow-xl border-2 border-amber-300 overflow-hidden text-center">
        <div className="bg-[#0b1f33] py-6 px-4 text-amber-300">
          <CheckCircle2 className="w-14 h-14 text-amber-400 mx-auto mb-2" />
          <p className="font-sanskrit text-sm text-amber-200">
            ॥ श्री कृष्णार्पणमस्तु ॥
          </p>
        </div>
        <div className="p-8 space-y-4">
          <h2 className="font-royal text-2xl font-bold text-[#0b1f33]">
            Registration Successful!
          </h2>
          <p className="text-slate-600 text-sm sm:text-base">
            Your entry for the Gita Olympiad has been received. Keep your Registration ID for reference:
          </p>
          <div className="inline-block px-6 py-2 bg-amber-50 border border-amber-300 rounded-full font-royal font-bold text-xl text-amber-700">
            #{successId}
          </div>
          <div className="pt-2">
            <button
              onClick={() => setSuccessId(null)}
              className="px-6 py-3 gold-shimmer text-[#0b1f33] font-bold rounded-xl shadow hover:opacity-95 transition"
            >
              Register Another Student
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Hero Banner with Krishna-Arjuna Chariot Image */}
      <div className="rounded-3xl overflow-hidden shadow-2xl border border-amber-400/40 bg-[#0b1f33] grid grid-cols-1 md:grid-cols-12">
        {/* Artwork Side */}
        <div className="md:col-span-5 relative min-h-[260px] md:min-h-full">
          <img
            src="/krishna-arjuna.jpg"
            alt="Lord Krishna imparting Bhagavad Gita wisdom to Arjuna"
            className="w-full h-full object-cover object-top"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0b1f33] via-transparent to-transparent md:bg-gradient-to-r md:from-transparent md:to-[#0b1f33]" />
        </div>

        {/* Title & Shloka Side */}
        <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-center text-white relative">
          <div className="inline-flex items-center gap-1.5 self-start px-3 py-1 rounded-full bg-amber-400/15 border border-amber-400/40 text-amber-300 text-xs font-semibold tracking-wider uppercase mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            Shrimad Bhagavad Gita Challenge
          </div>

          <h1 className="font-royal text-2xl sm:text-4xl font-bold text-amber-200 leading-tight">
            {config.heading}
          </h1>

          <p className="mt-3 text-slate-200 text-sm sm:text-base leading-relaxed">
            {config.subheading}
          </p>

          {/* Sacred Quote Box */}
          <div className="mt-5 p-3.5 rounded-xl bg-white/5 border-l-4 border-amber-400 backdrop-blur-sm">
            <p className="font-sanskrit text-amber-300 text-sm sm:text-base">
              "कर्मण्येवाधिकारस्ते मा फलेषु कदाचन"
            </p>
            <p className="text-xs text-slate-300 mt-1 italic">
              You have the right to perform your duty, but not to the fruits of action.
            </p>
          </div>
        </div>
      </div>

      {/* Main Registration Form Card */}
      <form
        onSubmit={handleSubmit}
        className="bg-white/95 backdrop-blur rounded-3xl shadow-xl border border-amber-200/80 overflow-hidden"
      >
        {/* Top Accent Strip */}
        <div className="h-2 gold-shimmer" />

        <div className="p-5 sm:p-8 space-y-6">
          <div className="flex items-center gap-2 border-b border-amber-100 pb-3">
            <BookOpen className="w-5 h-5 text-amber-600" />
            <h2 className="font-royal text-lg sm:text-xl font-bold text-[#0b1f33]">
              Participant Details
            </h2>
          </div>

          {error && (
            <div className="flex items-start gap-2 bg-red-50 border border-red-200 text-red-700 p-3.5 rounded-xl text-sm">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
            {config.fields.map((field) => {
              const isFullWidth = field.type === "textarea";
              return (
                <div key={field.id} className={isFullWidth ? "sm:col-span-2" : ""}>
                  <label className="block text-sm font-semibold text-[#0b1f33] mb-1.5">
                    {field.label}
                    {field.required && <span className="text-amber-600 ml-1">*</span>}
                  </label>

                  {field.type === "select" ? (
                    <select
                      required={field.required}
                      value={formData[field.id] || ""}
                      onChange={(e) => handleChange(field.id, e.target.value)}
                      className="w-full rounded-xl border border-amber-200 bg-amber-50/30 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition"
                    >
                      <option value="">{field.placeholder || "Select an option"}</option>
                      {(field.options || []).map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  ) : field.type === "textarea" ? (
                    <textarea
                      rows={3}
                      required={field.required}
                      placeholder={field.placeholder || ""}
                      value={formData[field.id] || ""}
                      onChange={(e) => handleChange(field.id, e.target.value)}
                      className="w-full rounded-xl border border-amber-200 bg-amber-50/30 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition"
                    />
                  ) : (
                    <input
                      type={field.type}
                      required={field.required}
                      placeholder={field.placeholder || ""}
                      value={formData[field.id] || ""}
                      onChange={(e) => handleChange(field.id, e.target.value)}
                      className="w-full rounded-xl border border-amber-200 bg-amber-50/30 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition"
                    />
                  )}
                </div>
              );
            })}
          </div>

          {/* Royal UPI Payment Box */}
          <div className="pt-4 border-t border-amber-100">
            <h3 className="font-royal text-lg font-bold text-[#0b1f33] mb-3">
              Dakshina / Registration Fee (₹{config.fee_amount})
            </h3>

            <div className="bg-gradient-to-br from-[#0b1f33] to-[#13385a] text-white rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row items-center gap-6 border border-amber-400/40 shadow-lg">
              <div className="bg-white p-3 rounded-2xl shadow-md ring-4 ring-amber-400/40 shrink-0">
                <QRCodeSVG value={upiLink} size={145} />
              </div>

              <div className="flex-1 text-center sm:text-left space-y-3">
                <p className="text-sm text-amber-100/90">
                  Scan this QR code using PhonePe, Google Pay, Paytm, or BHIM UPI to pay{" "}
                  <span className="font-bold text-amber-300">₹{config.fee_amount}</span>.
                </p>

                <div className="flex items-center justify-center sm:justify-start gap-2">
                  <code className="px-3.5 py-2 bg-white/10 border border-amber-400/40 rounded-xl font-mono text-sm font-semibold text-amber-200">
                    {config.upi_id}
                  </code>
                  <button
                    type="button"
                    onClick={handleCopyUpi}
                    className="p-2.5 bg-amber-400 text-[#0b1f33] rounded-xl hover:bg-amber-300 transition shadow"
                    title="Copy UPI ID"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                  {copied && (
                    <span className="text-xs font-semibold text-emerald-300">
                      Copied!
                    </span>
                  )}
                </div>

                <a
                  href={upiLink}
                  className="inline-flex items-center gap-2 px-5 py-2.5 gold-shimmer text-[#0b1f33] text-sm font-bold rounded-xl shadow hover:opacity-95 transition sm:hidden"
                >
                  <Smartphone className="w-4 h-4" />
                  Pay ₹{config.fee_amount} via UPI App
                </a>
              </div>
            </div>
          </div>

          {/* Screenshot Upload */}
          <div>
            <label className="block text-sm font-semibold text-[#0b1f33] mb-1.5">
              Upload Payment Screenshot (₹{config.fee_amount})
              <span className="text-amber-600 ml-1">*</span>
            </label>
            <label className="flex flex-col items-center justify-center w-full border-2 border-dashed border-amber-300 bg-amber-50/40 rounded-2xl p-6 cursor-pointer hover:border-amber-500 hover:bg-amber-50 transition">
              {previewUrl ? (
                <div className="text-center">
                  <img
                    src={previewUrl}
                    alt="Payment preview"
                    className="max-h-52 rounded-xl mx-auto mb-2 object-contain border-2 border-amber-200 shadow-sm"
                  />
                  <span className="text-xs text-amber-700 font-semibold">
                    Tap to replace screenshot
                  </span>
                </div>
              ) : (
                <div className="text-center text-slate-600">
                  <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center mx-auto mb-2">
                    <Upload className="w-6 h-6" />
                  </div>
                  <p className="text-sm font-semibold text-[#0b1f33]">
                    Tap to upload payment screenshot
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    JPG, PNG, or WEBP (Max 5MB)
                  </p>
                </div>
              )}
              <input
                type="file"
                accept="image/png, image/jpeg, image/webp"
                className="hidden"
                onChange={handleFileChange}
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-4 gold-shimmer hover:opacity-95 disabled:opacity-60 text-[#0b1f33] font-royal font-bold rounded-xl shadow-lg transition text-base tracking-wide"
          >
            {submitting ? "Submitting Registration..." : "Complete Registration"}
          </button>
        </div>
      </form>
    </div>
  );
}