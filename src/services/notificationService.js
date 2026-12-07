import {
  collection,
  doc,
  addDoc,
  updateDoc,
  query,
  where,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebase/config";

const notificationsCollection = collection(db, "notifications");

/**
 * Create a notification for a user.
 * @param {object} data
 * @param {string} data.userId     - recipient uid
 * @param {string} data.senderId   - actor uid
 * @param {string} data.senderName - actor display name
 * @param {string} data.type       - "message" | "reply" | future alert types
 * @param {string} data.message    - human-readable preview text
 * @param {string} [data.itemId]   - related item, used to open the conversation
 * @returns {Promise<string>} the new notification id
 */
export async function createNotification({ userId, senderId, senderName, type, message, itemId }) {
  const docRef = await addDoc(notificationsCollection, {
    userId, // recipient
    senderId,
    senderName,
    type,
    message,
    itemId: itemId || "",
    isRead: false,
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}

/**
 * Live subscription to the user's notifications, newest first.
 * Returns an unsubscribe function.
 */
export function subscribeNotifications(userId, callback) {
  // Single-field where without orderBy — no composite index required.
  // Sorting is done in JS.
  const q = query(notificationsCollection, where("userId", "==", userId));
  return onSnapshot(q, (snap) => {
    const notifications = snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => {
        const t = (x) => (x.createdAt?.toMillis ? x.createdAt.toMillis() : 0);
        return t(b) - t(a);
      });
    callback(notifications);
  });
}

/** Mark a single notification as read. */
export async function markNotificationRead(notificationId) {
  await updateDoc(doc(db, "notifications", notificationId), { isRead: true });
}

/** Mark all of the user's notifications as read. */
export async function markAllNotificationsRead(notifications) {
  const unread = notifications.filter((n) => !n.isRead);
  await Promise.all(
    unread.map((n) =>
      updateDoc(doc(db, "notifications", n.id), { isRead: true })
    )
  );
}

/** Relative time like "2 mins ago". */
export function timeAgo(dateObj) {
  if (!dateObj?.toDate) return "";
  const seconds = Math.floor((Date.now() - dateObj.toDate().getTime()) / 1000);
  if (seconds < 60) return "just now";
  const mins = Math.floor(seconds / 60);
  if (mins < 60) return `${mins} min${mins > 1 ? "s" : ""} ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} hour${hours > 1 ? "s" : ""} ago`;
  const days = Math.floor(hours / 24);
  return `${days} day${days > 1 ? "s" : ""} ago`;
}
