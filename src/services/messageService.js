import {
  collection,
  doc,
  addDoc,
  getDoc,
  getDocs,
  query,
  where,
  onSnapshot,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import { db } from "../firebase/config";
import { createNotification } from "./notificationService";

const messagesCollection = collection(db, "messages");

/**
 * Send a message about an item.
 * @param {object} data
 * @param {string} data.itemId    - the item being discussed
 * @param {string} data.senderId  - auth uid of the sender
 * @param {string} data.receiverId - auth uid of the item reporter
 * @param {string} data.content   - message text
 * @param {string} data.senderName - sender's displayName (currentUser.displayName);
 *   older documents may lack this field, so readers must fall back to "Anonymous"
 * @returns {Promise<string>} the new message id
 */
export async function sendMessage({ itemId, senderId, receiverId, content, senderName }) {
  const docRef = await addDoc(messagesCollection, {
    itemId,
    senderId,
    receiverId,
    content,
    senderName: senderName || "Anonymous",
    read: false,
    createdAt: serverTimestamp(),
  });

  // Notify the receiver about the new message/reply (skip self-messages)
  if (receiverId !== senderId) {
    try {
      await createNotification({
        userId: receiverId,
        senderId,
        senderName: senderName || "Anonymous",
        type: "message",
        message: `Sent you a message about an item: "${content.slice(0, 60)}${content.length > 60 ? "…" : ""}"`,
        itemId,
      });
    } catch {
      // notification failure shouldn't block the message itself
    }
  }

  return docRef.id;
}

/**
 * Get all messages between the current user and an item's reporter.
 * Fetches both directions and merges chronologically.
 * @param {string} itemId
 * @param {string} userA - auth uid (e.g. current user)
 * @param {string} userB - auth uid (e.g. item reporter)
 * @returns {Promise<Array<object>>} messages, oldest first, id included
 */
export async function getConversation(itemId, userA, userB) {
  const q = query(
    messagesCollection,
    where("itemId", "==", itemId),
    where("senderId", "in", [userA, userB])
  );
  const snapshot = await getDocs(q);

  return snapshot.docs
    .map((d) => ({ id: d.id, ...d.data() }))
    .filter((m) => m.senderId === userA || m.receiverId === userA)
    .filter((m) => m.senderId === userB || m.receiverId === userB)
    .sort((a, b) => {
      const t = (x) => (x.createdAt?.toMillis ? x.createdAt.toMillis() : 0);
      return t(a) - t(b);
    });
}

/**
 * Mark all messages the user received in an item conversation as read.
 * @param {Array<object>} messages - messages from getConversation()
 * @param {string} receiverId - auth uid of the reader
 */
export async function markConversationRead(messages, receiverId) {
  const unread = messages.filter(
    (m) => m.receiverId === receiverId && !m.read
  );
  await Promise.all(
    unread.map((m) => updateDoc(doc(db, "messages", m.id), { read: true }))
  );
}

/**
 * Live subscription to all messages involving the user (sent or received).
 * Returns an unsubscribe function.
 * @param {string} uid
 * @param {(messages: Array<object>) => void} callback
 */
export function subscribeUserMessages(uid, callback) {
  // "in" query without orderBy needs no composite index
  const q = query(messagesCollection, where("senderId", "in", [uid]));
  // A second listener for received messages ("array-contains" not needed;
  // receiverId is a plain field). Two single-field "in"/"==" queries avoid
  // composite indexes entirely.
  const qReceived = query(messagesCollection, where("receiverId", "==", uid));

  const merge = (a, b) => {
    const seen = new Map();
    [...a, ...b].forEach((m) => seen.set(m.id, m));
    const t = (x) => (x.createdAt?.toMillis ? x.createdAt.toMillis() : 0);
    return [...seen.values()].sort((x, y) => t(y) - t(x));
  };

  let sent = [];
  let received = [];
  const emit = () => callback(merge(sent, received));

  const unsubs = [
    onSnapshot(q, (snap) => {
      sent = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      emit();
    }),
    onSnapshot(qReceived, (snap) => {
      received = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      emit();
    }),
  ];
  return () => unsubs.forEach((u) => u());
}

/**
 * Live subscription to one conversation (between two users about an item).
 * Returns an unsubscribe function.
 */
export function subscribeConversation(itemId, userA, userB, callback) {
  const q = query(
    messagesCollection,
    where("itemId", "==", itemId),
    where("senderId", "in", [userA, userB])
  );
  return onSnapshot(q, (snap) => {
    const messages = snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .filter((m) => m.senderId === userA || m.receiverId === userA)
      .filter((m) => m.senderId === userB || m.receiverId === userB)
      .sort((a, b) => {
        const t = (x) => (x.createdAt?.toMillis ? x.createdAt.toMillis() : 0);
        return t(a) - t(b);
      });
    callback(messages);
  });
}

/**
 * Fetch a user's public profile (displayName) from the users collection.
 */
export async function getUser(uid) {
  const snapshot = await getDoc(doc(db, "users", uid));
  if (!snapshot.exists()) return null;
  return { uid: snapshot.id, ...snapshot.data() };
}
