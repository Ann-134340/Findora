import { useEffect, useRef, useState } from "react";
import { useAuth } from "../../features/auth/context/AuthContext";
import {
  subscribeNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  timeAgo,
} from "../../services/notificationService";
import Icon from "../ui/Icon";

/**
 * Notification bell + dropdown for the navbar.
 * Member 1 design tokens; dropdown attached directly below the bell.
 */
export default function NotificationBell() {
  const { currentUser } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [open, setOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(5);
  const wrapRef = useRef(null);
  const listRef = useRef(null);

  useEffect(() => {
    if (!currentUser) {
      setNotifications([]);
      return;
    }
    return subscribeNotifications(currentUser.uid, setNotifications);
  }, [currentUser]);

  // Close when clicking anywhere outside
  useEffect(() => {
    const handler = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  if (!currentUser) return null;

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const handleNotificationClick = async (n) => {
    if (!n.isRead) await markNotificationRead(n.id).catch(() => {});
    setOpen(false);
    if (n.itemId) {
      // Open the related conversation in the chat panel
      window.dispatchEvent(
        new CustomEvent("findora:open-chat", { detail: { itemId: n.itemId } })
      );
    }
  };

  // "View All" appears only with more than 5 notifications; it expands the
  // list in place instead of navigating away.
  const showViewAll = notifications.length > 5;
  const visibleLimit = showViewAll ? visibleCount : notifications.length;

  const handleViewAll = () => {
    // Expand in place: reveal the rest and scroll the list to the end
    setVisibleCount(notifications.length);
    requestAnimationFrame(() => {
      listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
    });
  };

  return (
    <div className="relative" ref={wrapRef}>
      {/* Bell button with unread badge */}
      <button
        onClick={() => setOpen((o) => !o)}
        className="relative flex h-10 w-10 items-center justify-center rounded-full text-gray-600 transition hover:bg-secondary-light hover:text-primary"
        aria-label="Notifications"
        aria-expanded={open}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-[22px] w-[22px]"
        >
          <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.7 21a2 2 0 0 1-3.4 0" />
        </svg>
        {unreadCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-red-600 px-1 text-[11px] font-semibold text-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown — attached directly below the bell */}
      {open && (
        <div className="absolute right-0 top-[52px] z-[200] w-[340px] max-w-[calc(100vw-32px)] rounded-2xl bg-white p-4 shadow-[0_12px_40px_rgba(18,59,70,0.18)]">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-base font-bold text-primary">Notifications</h3>
            {unreadCount > 0 && (
              <button
                onClick={() => markAllNotificationsRead(notifications).catch(() => {})}
                className="text-xs font-semibold text-secondary hover:underline"
              >
                Mark all as read
              </button>
            )}
          </div>

          {/* Fixed-height scrollable list */}
          <div className="max-h-[350px] overflow-y-auto" ref={listRef}>
            {notifications.length === 0 ? (
              <div className="flex flex-col items-center gap-2 py-10 text-center text-sm text-gray-500">
                <Icon name="chat" className="h-8 w-8 text-secondary opacity-70" />
                No notifications yet.
              </div>
            ) : (
              notifications.slice(0, visibleLimit).map((n) => (
                <button
                  key={n.id}
                  onClick={() => handleNotificationClick(n)}
                  className={`flex w-full items-start gap-3 rounded-xl px-2 py-2.5 text-left transition hover:bg-[#f4fafa] ${
                    !n.isRead ? "bg-[#e9f5f4]" : ""
                  }`}
                >
                  {/* Sender initials avatar */}
                  <div className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-[10px] bg-secondary-light text-sm font-semibold text-secondary-dark">
                    {(n.senderName || "?").charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13.5px] font-semibold text-[#1c2b2d]">
                      {n.senderName || "Someone"}
                    </p>
                    <span className="block truncate text-[12.5px] text-gray-500">
                      {n.message}
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5 text-[11.5px] text-gray-400 max-sm:hidden">
                    {timeAgo(n.createdAt)}
                    {!n.isRead && <span className="h-2 w-2 rounded-full bg-secondary" />}
                  </div>
                </button>
              ))
            )}
          </div>

          {/* Footer — only when there are more than 5 notifications */}
          {showViewAll && visibleCount < notifications.length && (
            <div className="mt-1.5 border-t border-gray-100 pt-2.5 text-center">
              <button
                onClick={handleViewAll}
                className="text-[13px] font-semibold text-secondary hover:underline"
              >
                View All Notifications ({notifications.length}) →
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
