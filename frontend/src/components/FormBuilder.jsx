import React, { useState } from "react";
import { Plus, Trash2, Save, Check } from "lucide-react";

export default function FormBuilder({ config, token, onSaved }) {
  const [heading, setHeading] = useState(config.heading);
  const [subheading, setSubheading] = useState(config.subheading);
  const [feeAmount, setFeeAmount] = useState(config.fee_amount);
  const [upiId, setUpiId] = useState(config.upi_id);
  const [fields, setFields] = useState(config.fields);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState(false);

  const updateField = (index, key, value) => {
    setFields((prev) =>
      prev.map((f, i) => (i === index ? { ...f, [key]: value } : f))
    );
  };

  const addField = () => {
    const newId = `custom_${Date.now()}`;
    setFields((prev) => [
      ...prev,
      {
        id: newId,
        label: "New Field",
        type: "text",
        required: false,
        placeholder: "",
        options: [],
      },
    ]);
  };

  const removeField = (index) => {
    setFields((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    setSaving(true);
    setSavedMsg(false);
    try {
      const cleanedFields = fields.map((f) => ({
        ...f,
        options:
          f.type === "select"
            ? Array.isArray(f.options)
              ? f.options
              : String(f.options)
                  .split(",")
                  .map((s) => s.trim())
                  .filter(Boolean)
            : [],
      }));

      const res = await fetch("/api/form-config", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          heading,
          subheading,
          fee_amount: Number(feeAmount),
          upi_id: upiId,
          fields: cleanedFields,
        }),
      });
      if (!res.ok) throw new Error("Failed to save configuration");
      setSavedMsg(true);
      onSaved();
      setTimeout(() => setSavedMsg(false), 3000);
    } catch (err) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Settings */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
        <h3 className="text-lg font-semibold text-slate-900">
          Form Heading & Payment Settings
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Form Heading
            </label>
            <input
              type="text"
              value={heading}
              onChange={(e) => setHeading(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Subheading / Instructions
            </label>
            <textarea
              rows={2}
              value={subheading}
              onChange={(e) => setSubheading(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              UPI ID
            </label>
            <input
              type="text"
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Registration Fee (₹)
            </label>
            <input
              type="number"
              value={feeAmount}
              onChange={(e) => setFeeAmount(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
        </div>
      </div>

      {/* Dynamic Fields */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-slate-900">Form Input Fields</h3>
          <button
            type="button"
            onClick={addField}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 text-white text-xs font-medium rounded-lg hover:bg-slate-800"
          >
            <Plus className="w-4 h-4" /> Add Input
          </button>
        </div>

        <div className="space-y-3">
          {fields.map((field, idx) => (
            <div
              key={field.id}
              className="p-4 rounded-xl border border-slate-200 bg-slate-50 grid grid-cols-1 sm:grid-cols-12 gap-3 items-start"
            >
              <div className="sm:col-span-4">
                <label className="block text-[11px] font-medium text-slate-500 mb-1">
                  Label
                </label>
                <input
                  type="text"
                  value={field.label}
                  onChange={(e) => updateField(idx, "label", e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm bg-white"
                />
              </div>

              <div className="sm:col-span-3">
                <label className="block text-[11px] font-medium text-slate-500 mb-1">
                  Input Type
                </label>
                <select
                  value={field.type}
                  onChange={(e) => updateField(idx, "type", e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm bg-white"
                >
                  <option value="text">Text</option>
                  <option value="tel">Phone</option>
                  <option value="number">Number</option>
                  <option value="textarea">Long Text</option>
                  <option value="select">Dropdown</option>
                </select>
              </div>

              <div className="sm:col-span-3">
                <label className="block text-[11px] font-medium text-slate-500 mb-1">
                  Placeholder
                </label>
                <input
                  type="text"
                  value={field.placeholder || ""}
                  onChange={(e) => updateField(idx, "placeholder", e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm bg-white"
                />
              </div>

              <div className="sm:col-span-2 flex items-center justify-between sm:justify-end gap-3 pt-5">
                <label className="inline-flex items-center gap-1.5 text-xs text-slate-700">
                  <input
                    type="checkbox"
                    checked={field.required}
                    onChange={(e) => updateField(idx, "required", e.target.checked)}
                    className="rounded border-slate-300 text-orange-600 focus:ring-orange-500"
                  />
                  Required
                </label>
                <button
                  type="button"
                  onClick={() => removeField(idx)}
                  className="text-red-500 hover:text-red-700 p-1"
                  title="Remove field"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {field.type === "select" && (
                <div className="sm:col-span-12">
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">
                    Dropdown Options (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={
                      Array.isArray(field.options)
                        ? field.options.join(", ")
                        : field.options
                    }
                    onChange={(e) =>
                      updateField(
                        idx,
                        "options",
                        e.target.value.split(",").map((s) => s.trimStart())
                      )
                    }
                    className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm bg-white"
                    placeholder="Option 1, Option 2, Option 3"
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-end gap-3">
        {savedMsg && (
          <span className="inline-flex items-center gap-1 text-sm text-emerald-600 font-medium">
            <Check className="w-4 h-4" /> Changes saved live!
          </span>
        )}
        <button
          onClick={handleSave}
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white font-semibold rounded-xl text-sm transition"
        >
          <Save className="w-4 h-4" />
          {saving ? "Saving..." : "Save Form Changes"}
        </button>
      </div>
    </div>
  );
}