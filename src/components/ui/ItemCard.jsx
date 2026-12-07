import { Link, useNavigate } from "react-router-dom";
import Icon from "./Icon";
import { CATEGORY_IMAGES, formatDate } from "../../utils/constants";

/**
 * Found-item badge. `reportType` is kept from the Firestore schema; all
 * reports are found items.
 */
export function StatusBadge({ reportType, className = "" }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold uppercase tracking-wide text-emerald-600 ${className}`}
    >
      <Icon name="found" className="h-3.5 w-3.5" />
      Found
    </span>
  );
}

export function CategoryBadge({ category }) {
  return (
    <span className="inline-block rounded-full bg-secondary-light px-3 py-1 text-xs font-semibold text-secondary-dark">
      {category}
    </span>
  );
}

/** Ask the global ChatPanel to open a conversation about this item. */
export function chatAboutItem(itemId) {
  window.dispatchEvent(
    new CustomEvent("findora:open-chat", { detail: { itemId } })
  );
}

/**
 * Item card — Member 3's horizontal layout expressed in Member 1 tokens.
 * Expects an item document from itemService:
 * { id, itemName, reportType, category, location, date, imageUrl }.
 */
export function ItemCard({ item }) {
  const navigate = useNavigate();
  const img = item.imageUrl || CATEGORY_IMAGES[item.category] || CATEGORY_IMAGES.Other;

  return (
    <article className="flex h-full flex-col rounded-card bg-white p-4 shadow-sm2 ring-1 ring-gray-200 transition hover:-translate-y-0.5 hover:shadow-lg2">
      {/* 1. Status badge at the very top */}
      <StatusBadge reportType={item.reportType} className="self-start" />

      {/* 2. Item image below the badge */}
      <img
        src={img}
        alt={item.itemName}
        onClick={() => navigate(`/items/${item.id}`)}
        onError={(e) => (e.target.src = "/img/items/other.svg")}
        className="mt-3 aspect-[4/3] w-full cursor-pointer rounded-xl bg-[#e5eeed] object-cover"
        loading="lazy"
      />

      {/* 3. Item name — max 2 lines, ellipsis overflow */}
      <h3
        onClick={() => navigate(`/items/${item.id}`)}
        className="mt-3 line-clamp-2 min-h-[1.75rem] cursor-pointer text-lg font-bold leading-snug text-primary"
        title={item.itemName}
      >
        {item.itemName}
      </h3>

      {/* 4. Location below item name — full text, wraps instead of truncating */}
      <div className="mt-1.5 flex items-start gap-2 text-sm text-gray-500">
        <Icon name="pin" className="mt-0.5 h-4 w-4 shrink-0 text-secondary" />
        <span className="line-clamp-2">{item.location}</span>
      </div>

      {/* 5. Date below location */}
      <div className="mt-1 flex items-center gap-2 text-sm text-gray-500">
        <Icon name="calendar" className="h-4 w-4 shrink-0 text-secondary" />
        {formatDate(item.date)}
      </div>

      {/* 6. View Details pinned to the bottom regardless of content length */}
      <div className="mt-auto flex items-center pt-4">
        <Link
          to={`/items/${item.id}`}
          className="rounded-full bg-secondary px-4 py-1.5 text-[13px] font-semibold text-white transition hover:bg-secondary-dark"
        >
          View Details
        </Link>
      </div>
    </article>
  );
}

export function EmptyState({ title, message, to, btnText, children }) {
  return (
    <div className="col-span-full rounded-card border-2 border-dashed border-gray-300 bg-white px-6 py-16 text-center">
      <Icon name="search" className="mx-auto mb-4 h-14 w-14 text-slate-400" />
      <h3 className="text-xl font-semibold">{title}</h3>
      <p className="mx-auto mb-6 max-w-md text-gray-500">{message}</p>
      {to && btnText && (
        <Link
          to={to}
          className="inline-flex items-center justify-center rounded-btn bg-secondary px-6 py-3 font-semibold text-white transition hover:bg-secondary-dark"
        >
          {btnText}
        </Link>
      )}
      {children}
    </div>
  );
}

export function LoadingSpinner() {
  return <div className="loading-spinner" aria-label="Loading" />;
}
