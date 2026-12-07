import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { getItems } from "../services/itemService";
import Icon from "../components/ui/Icon";
import {
  ItemCard,
  EmptyState,
  LoadingSpinner,
} from "../components/ui/ItemCard";
import { CATEGORIES, LOCATIONS } from "../utils/constants";

export default function BrowsePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const q = searchParams.get("q") || "";
  const category = searchParams.get("category") || "";
  const location = searchParams.get("location") || "";

  // URL params are the single source of truth — changing them (via navigate,
  // footer links, or the filter controls below) re-runs the query.
  useEffect(() => {
    setLoading(true);
    setLoadError(false);
    const filters = {};
    if (category) filters.category = category;
    if (location) filters.location = location;

    getItems(filters)
      .then((data) => {
        const needle = q.trim().toLowerCase();
        const filtered = needle
          ? data.filter(
              (i) =>
                (i.itemName + " " + (i.description || ""))
                  .toLowerCase()
                  .includes(needle)
            )
          : data;
        setItems(filtered);
      })
      .catch(() => {
        setLoadError(true);
        setItems([]);
      })
      .finally(() => setLoading(false));
  }, [q, category, location]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next, { replace: true });
  };

  return (
    <section className="mx-auto max-w-[1180px] px-6 pb-10 pt-16">
      <div className="mx-auto mb-8 max-w-[640px] text-center">
        <span className="mb-2.5 inline-block text-[13px] font-bold uppercase tracking-widest text-secondary">
          Campus Listings
        </span>
        <h2 className="text-3xl">Browse Items</h2>
        <p className="mt-3 text-gray-500">
          Search through all items reported found across the UMK
          Pengkalan Chepa campus.
        </p>
      </div>

      {/* Category chips (from Member 3 design, Member 1 tokens) */}
      <div className="mx-auto flex max-w-[1180px] flex-wrap gap-3.5">
        <button
          onClick={() => updateParam("category", null)}
          className={`rounded-full border-[1.5px] px-[22px] py-2.5 text-[15px] font-medium transition ${
            !category
              ? "border-secondary bg-secondary font-semibold text-white"
              : "border-[#dce9e8] bg-white text-[#33565a] hover:border-secondary hover:text-secondary"
          }`}
        >
          All Items
        </button>
        {CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={() => updateParam("category", c)}
            className={`rounded-full border-[1.5px] px-[22px] py-2.5 text-[15px] font-medium transition ${
              category === c
                ? "border-secondary bg-secondary font-semibold text-white"
                : "border-[#dce9e8] bg-white text-[#33565a] hover:border-secondary hover:text-secondary"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Filters — status and location remain dropdowns; category moved to chips */}
      <form
        onSubmit={(e) => e.preventDefault()}
        className="my-8 grid grid-cols-1 gap-3.5 rounded-card border border-gray-200 bg-white p-5 shadow-sm2 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr]"
      >
        <div className="flex rounded-btn border-[1.5px] border-gray-200 p-1 sm:col-span-2 lg:col-span-1">
          <input
            type="text"
            defaultValue={q}
            onChange={(e) => updateParam("q", e.target.value.trim() || null)}
            placeholder="Search item name or description…"
            aria-label="Search"
            className="min-w-0 flex-1 bg-transparent px-3 py-2 text-[15px] outline-none"
          />
          <button
            type="submit"
            className="rounded-md bg-secondary px-4 py-1.5 text-sm font-semibold text-white transition hover:bg-secondary-dark"
          >
            Search
          </button>
        </div>
        <select className="input" value={location} onChange={(e) => updateParam("location", e.target.value)} aria-label="Filter by location">
          <option value="">All Locations</option>
          {LOCATIONS.map((l) => (
            <option key={l} value={l}>{l}</option>
          ))}
        </select>
      </form>

      <p className="mb-4 text-[14.5px] text-gray-500">
        Showing <b className="text-primary">{items.length}</b> item
        {items.length !== 1 ? "s" : ""}
      </p>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4 max-lg:grid-cols-2">
        {loading ? (
          <div className="col-span-full"><LoadingSpinner /></div>
        ) : loadError ? (
          <EmptyState
            title="Something went wrong"
            message="Items could not be loaded from the database. Check your connection and try again."
          >
            <button
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center rounded-btn bg-secondary px-6 py-3 font-semibold text-white transition hover:bg-secondary-dark"
            >
              Retry
            </button>
          </EmptyState>
        ) : items.length === 0 ? (
          <EmptyState
            title="No items found"
            message="No items match your search or filters. Try adjusting the filters, or report the item if it is still missing."
            to="/report"
            btnText="Report an Item"
          />
        ) : (
          items.map((item) => <ItemCard key={item.id} item={item} />)
        )}
      </div>
    </section>
  );
}
