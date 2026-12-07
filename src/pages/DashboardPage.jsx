import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../features/auth/context/AuthContext";
import { getItems, updateItem, deleteItem } from "../services/itemService";
import { StatusBadge, EmptyState, LoadingSpinner } from "../components/ui/ItemCard";
import Icon from "../components/ui/Icon";
import { CATEGORIES, LOCATIONS, CATEGORY_IMAGES, formatDate } from "../utils/constants";

export default function DashboardPage() {
  const { currentUser } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(null); // item id
  const [editingItem, setEditingItem] = useState(null); // full item object, or null
  const [editErrors, setEditErrors] = useState({});
  const [editSaving, setEditSaving] = useState(false);
  const [editError, setEditError] = useState("");

  const loadMyReports = () => {
    if (!currentUser) return;
    setLoading(true);
    setLoadError(false);
    getItems({ userId: currentUser.uid })
      .then(setItems)
      .catch(() => setLoadError(true))
      .finally(() => setLoading(false));
  };

  useEffect(loadMyReports, [currentUser?.uid]);

  const total = items.length;
  const open = items.filter((i) => i.status === "open").length;
  const resolved = items.filter((i) => i.status === "resolved").length;

  const handleMarkResolved = async (id) => {
    try {
      await updateItem(id, { status: "resolved" });
      setItems((prev) =>
        prev.map((i) => (i.id === id ? { ...i, status: "resolved" } : i))
      );
    } catch {
      alert("Could not update the item. Please try again.");
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteItem(id);
      setItems((prev) => prev.filter((i) => i.id !== id));
      setConfirmingDelete(null);
    } catch {
      alert("Could not delete the item. Please try again.");
    }
  };

  // Guard: only the owner may open the edit modal for an item.
  const openEdit = (item) => {
    if (currentUser && item.userId === currentUser.uid) {
      setEditingItem(item);
      setEditErrors({});
      setEditError("");
    }
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditingItem((prev) => ({ ...prev, [name]: value }));
    setEditErrors((prev) => ({ ...prev, [name]: "" }));
    setEditError("");
  };

  const validateEdit = () => {
    const newErrors = {};
    if (editingItem.itemName.trim().length < 2)
      newErrors.itemName = "Please enter the item name.";
    if (!editingItem.category) newErrors.category = "Please select a category.";
    if (editingItem.description.trim().length < 20)
      newErrors.description = "Please describe the item (at least 20 characters).";
    if (!editingItem.location) newErrors.location = "Please select a location.";
    if (!["open", "resolved"].includes(editingItem.status))
      newErrors.status = "Invalid status.";
    return newErrors;
  };

  const handleEditSave = async (e) => {
    e.preventDefault();
    const newErrors = validateEdit();
    if (Object.keys(newErrors).length > 0) {
      setEditErrors(newErrors);
      return;
    }

    setEditSaving(true);
    setEditError("");
    try {
      const updates = {
        itemName: editingItem.itemName.trim(),
        description: editingItem.description.trim(),
        category: editingItem.category,
        location: editingItem.location,
        status: editingItem.status,
      };
      await updateItem(editingItem.id, updates);
      setItems((prev) =>
        prev.map((i) => (i.id === editingItem.id ? { ...i, ...updates } : i))
      );
      setEditingItem(null);
    } catch {
      setEditError("Failed to save changes. Please try again.");
    } finally {
      setEditSaving(false);
    }
  };

  const stats = [
    { label: "Total Reports", value: total, icon: "tag" },
    { label: "Open", value: open, icon: "report" },
    { label: "Resolved", value: resolved, icon: "found" },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      {/* Welcome header */}
      <h1 className="text-2xl font-bold text-primary">
        Welcome back, {currentUser?.displayName || "user"} 👋
      </h1>
      <p className="mt-1.5 text-gray-500">
        Manage your found-item reports and track their status.
      </p>

      {/* 1. Statistics cards */}
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        {stats.map(({ label, value, icon }) => (
          <div
            key={label}
            className="flex items-center gap-4 rounded-card bg-white p-5 shadow-sm2 ring-1 ring-gray-200"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-secondary-light">
              <Icon name={icon} className="h-6 w-6 text-secondary" />
            </div>
            <div>
              <div className="font-head text-2xl font-bold text-secondary">
                {loading ? "–" : value}
              </div>
              <div className="text-sm font-medium text-gray-500">{label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* 2. My Reports section */}
      <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-xl font-bold text-primary">My Reports</h2>
        <Link
          to="/report"
          className="rounded-btn bg-secondary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-secondary-dark"
        >
          + New Report
        </Link>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
        {loading ? (
          <div className="col-span-full"><LoadingSpinner /></div>
        ) : loadError ? (
          <div className="col-span-full">
            <EmptyState
              title="Something went wrong"
              message="Your reports could not be loaded. Check your connection and try again."
            >
              <button
                onClick={loadMyReports}
                className="rounded-btn bg-secondary px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-secondary-dark"
              >
                Retry
              </button>
            </EmptyState>
          </div>
        ) : items.length === 0 ? (
          <div className="col-span-full">
            <EmptyState
              title="No reports yet"
              message="You haven't reported any found items. Found something on campus? Be the first to report it."
              to="/report"
              btnText="Report an Item"
            />
          </div>
        ) : (
          items.map((item) => (
            <div
              key={item.id}
              className="flex gap-4 rounded-card bg-white p-4 shadow-sm2 ring-1 ring-gray-200"
            >
              <img
                src={item.imageUrl || CATEGORY_IMAGES[item.category] || CATEGORY_IMAGES.Other}
                alt={item.itemName}
                onError={(e) => (e.target.src = "/img/items/other.svg")}
                className="h-[120px] w-[110px] shrink-0 rounded-xl bg-[#e5eeed] object-cover"
                loading="lazy"
              />
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-center gap-2">
                  <StatusBadge reportType={item.reportType} />
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide ${
                      item.status === "resolved"
                        ? "bg-emerald-100 text-emerald-600"
                        : "bg-amber-100 text-amber-600"
                    }`}
                  >
                    {item.status}
                  </span>
                </div>
                <h3 className="mt-1.5 line-clamp-1 text-base font-bold text-primary">
                  {item.itemName}
                </h3>
                <div className="mt-0.5 flex items-center gap-1.5 text-[13px] text-gray-500">
                  <Icon name="pin" className="h-3.5 w-3.5 shrink-0 text-secondary" />
                  <span className="truncate">{item.location}</span>
                </div>
                <div className="mt-0.5 text-[13px] text-gray-500">
                  Reported {formatDate(item.date)}
                </div>

                {/* Actions: View / Edit / Delete / Mark as Resolved */}
                <div className="mt-auto flex flex-wrap items-center gap-2 pt-3">
                  <Link
                    to={`/items/${item.id}`}
                    className="rounded-full border-[1.5px] border-secondary px-3.5 py-1.5 text-xs font-semibold text-secondary transition hover:bg-secondary-light"
                  >
                    View
                  </Link>
                  <button
                    onClick={() => openEdit(item)}
                    className="rounded-full border-[1.5px] border-gray-300 px-3.5 py-1.5 text-xs font-semibold text-gray-600 transition hover:bg-gray-50"
                  >
                    Edit
                  </button>
                  {confirmingDelete === item.id ? (
                    <>
                      <button
                        onClick={() => handleDelete(item.id)}
                        className="rounded-full bg-red-600 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-red-700"
                      >
                        Confirm delete
                      </button>
                      <button
                        onClick={() => setConfirmingDelete(null)}
                        className="rounded-full px-2.5 py-1.5 text-xs font-medium text-gray-500 hover:text-gray-700"
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={() => setConfirmingDelete(item.id)}
                      className="rounded-full border-[1.5px] border-red-200 px-3.5 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                    >
                      Delete
                    </button>
                  )}
                  {item.status !== "resolved" && (
                    <button
                      onClick={() => handleMarkResolved(item.id)}
                      className="rounded-full bg-secondary px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-secondary-dark"
                    >
                      Mark as Resolved
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Edit modal — prefilled form; saves via updateItem() */}
      {editingItem && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-primary/55 p-5"
          onClick={(e) => e.target === e.currentTarget && !editSaving && setEditingItem(null)}
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[90vh] w-full max-w-[560px] overflow-y-auto rounded-card bg-white p-[30px] shadow-lg2">
            <div className="mb-1 flex items-center justify-between">
              <h3 className="text-lg font-semibold">Edit Report</h3>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                disabled={editSaving}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-xl text-gray-500 transition hover:bg-secondary-light hover:text-primary disabled:opacity-50"
                aria-label="Close edit form"
              >
                ✕
              </button>
            </div>
            <p className="mb-5 text-sm text-gray-500">
              Update the details of your found-item report.
            </p>

            {editError && (
              <div role="alert" className="mb-4 rounded-btn border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-600">
                {editError}
              </div>
            )}

            <form onSubmit={handleEditSave} className="flex flex-col gap-4" noValidate>
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-primary">
                  Item Name <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  name="itemName"
                  maxLength={80}
                  value={editingItem.itemName}
                  onChange={handleEditChange}
                  className={`input ${editErrors.itemName ? "border-red-500" : ""}`}
                />
                {editErrors.itemName && <p className="mt-1 text-xs text-red-600">{editErrors.itemName}</p>}
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-primary">
                  Description <span className="text-red-600">*</span>
                </label>
                <textarea
                  name="description"
                  rows={4}
                  maxLength={800}
                  value={editingItem.description}
                  onChange={handleEditChange}
                  className={`input ${editErrors.description ? "border-red-500" : ""}`}
                />
                {editErrors.description && <p className="mt-1 text-xs text-red-600">{editErrors.description}</p>}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-primary">
                    Category <span className="text-red-600">*</span>
                  </label>
                  <select
                    name="category"
                    value={editingItem.category}
                    onChange={handleEditChange}
                    className={`input ${editErrors.category ? "border-red-500" : ""}`}
                  >
                    <option value="">Select a category…</option>
                    {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                  {editErrors.category && <p className="mt-1 text-xs text-red-600">{editErrors.category}</p>}
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-primary">
                    Location <span className="text-red-600">*</span>
                  </label>
                  <select
                    name="location"
                    value={editingItem.location}
                    onChange={handleEditChange}
                    className={`input ${editErrors.location ? "border-red-500" : ""}`}
                  >
                    <option value="">Select a location…</option>
                    {LOCATIONS.map((l) => <option key={l} value={l}>{l}</option>)}
                  </select>
                  {editErrors.location && <p className="mt-1 text-xs text-red-600">{editErrors.location}</p>}
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-primary">
                  Status
                </label>
                <select
                  name="status"
                  value={editingItem.status || "open"}
                  onChange={handleEditChange}
                  className="input"
                >
                  <option value="open">Open</option>
                  <option value="resolved">Resolved</option>
                </select>
              </div>

              <div className="mt-2 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  disabled={editSaving}
                  className="rounded-lg px-4 py-2 text-sm font-semibold text-primary transition hover:bg-secondary-light disabled:opacity-60"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={editSaving}
                  className="inline-flex items-center gap-2 rounded-btn bg-secondary px-4 py-2 text-sm font-semibold text-white transition hover:bg-secondary-dark disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {editSaving && (
                    <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                    </svg>
                  )}
                  {editSaving ? "Saving…" : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
