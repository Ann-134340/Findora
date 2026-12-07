import {
  collection,
  doc,
  addDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../firebase/config";

const itemsCollection = collection(db, "items");

/**
 * Create a new item report (always a found item).
 * @param {object} data - itemName, category, description,
 *   location, specificLocation, date, imageUrl, userId, userName
 * @returns {Promise<string>} the new document id
 */
export async function createItem(data) {
  const docRef = await addDoc(itemsCollection, {
    itemName: data.itemName,
    // All reports are found items; the field is kept for Firestore compatibility
    reportType: "found",
    category: data.category,
    description: data.description,
    location: data.location,
    specificLocation: data.specificLocation,
    date: data.date,
    imageUrl: data.imageUrl || "",
    userId: data.userId,
    userName: data.userName || "Anonymous",
    status: "open",
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}

/**
 * Get items, optionally filtered.
 * @param {object} [filters]
 * @param {string} [filters.reportType] - kept for Firestore compatibility; reports are always "found"
 * @param {"open"|"claimed"|"resolved"} [filters.status]
 * @param {string} [filters.userId]
 * @param {string} [filters.category]
 * @param {string} [filters.location]
 * @returns {Promise<Array<object>>} array of items with id included
 */
export async function getItems(filters = {}) {
  const constraints = [];

  if (filters.reportType) constraints.push(where("reportType", "==", filters.reportType));
  if (filters.status) constraints.push(where("status", "==", filters.status));
  if (filters.userId) constraints.push(where("userId", "==", filters.userId));
  if (filters.category) constraints.push(where("category", "==", filters.category));
  if (filters.location) constraints.push(where("location", "==", filters.location));

  // NOTE: no orderBy("createdAt") alongside where() — that combination
  // requires a manually-created composite index in Firestore. Sorting is
  // done in JS below so every single-field filter works with zero indexes.
  const q = query(itemsCollection, ...constraints);
  const snapshot = await getDocs(q);

  const items = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));

  const timeOf = (t) => (t?.toMillis ? t.toMillis() : 0);
  return items.sort((a, b) => timeOf(b.createdAt) - timeOf(a.createdAt));
}

/**
 * Get a single item by its document id.
 * @param {string} id
 * @returns {Promise<object|null>} the item, or null if not found
 */
export async function getItemById(id) {
  const docRef = doc(db, "items", id);
  const snapshot = await getDoc(docRef);

  if (!snapshot.exists()) return null;
  return { id: snapshot.id, ...snapshot.data() };
}

/**
 * Update an item's fields.
 * Only the owner's request should be allowed to call this — enforce in security rules.
 * @param {string} id
 * @param {object} updates - subset of fields to change, e.g. { status: "resolved" }
 */
export async function updateItem(id, updates) {
  const docRef = doc(db, "items", id);
  await updateDoc(docRef, updates);
}

/**
 * Delete an item.
 * Only the owner's request should be allowed to call this — enforce in security rules.
 * @param {string} id
 */
export async function deleteItem(id) {
  const docRef = doc(db, "items", id);
  await deleteDoc(docRef);
}
