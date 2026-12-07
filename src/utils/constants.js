export const CATEGORIES = [
  "Electronics",
  "Wallet & Cards",
  "Keys",
  "Bags",
  "Books & Notes",
  "Clothing",
  "Jewellery & Accessories",
  "Water Bottle",
  "Sports Equipment",
  "Other",
];

export const LOCATIONS = [
  "Main Campus, Pengkalan Chepa",
  "Library (Perpustakaan UMK)",
  "Dataran Wawasan",
  "Faculty of Entrepreneurship & Business",
  "Faculty of Agro Based Industry (Jeli)",
  "Faculty of Earth Science",
  "Student Dormitory (KK1 / KK2)",
  "Cafeteria / Food Court",
  "Sports Complex / Stadium",
  "Bus Stop / Pedestrian Walk",
  "Musolla / Surau",
  "Parking Area",
  "Other",
];

export const CATEGORY_IMAGES = {
  Electronics: "/img/items/airpods.svg",
  "Wallet & Cards": "/img/items/wallet.svg",
  Keys: "/img/items/keys.svg",
  Bags: "/img/items/backpack.svg",
  "Books & Notes": "/img/items/calculator.svg",
  Clothing: "/img/items/other.svg",
  "Jewellery & Accessories": "/img/items/other.svg",
  "Water Bottle": "/img/items/bottle.svg",
  "Sports Equipment": "/img/items/other.svg",
  Other: "/img/items/other.svg",
};

export function formatDate(dateStr) {
  if (!dateStr) return "";
  const d = new Date(dateStr);
  if (isNaN(d)) return String(dateStr);
  return d.toLocaleDateString("en-MY", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
