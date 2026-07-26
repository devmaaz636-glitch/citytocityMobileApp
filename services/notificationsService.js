import { addDoc, collection, getDocs, query, where } from "firebase/firestore";
import { db } from "../config/firebaseConfig";

/** Design fallback for guests */
export const STATIC_NOTIFICATION_SECTIONS = [
  {
    title: "Today",
    data: [
      {
        id: "1",
        time: "09:10 pm",
        parts: [
          { text: "Congratulation! ", bold: true },
          { text: "your seat has been Booked in ", bold: false },
          { text: "K2 Hamliya to Islamabad", bold: true },
        ],
      },
      {
        id: "2",
        time: "03:10 am",
        parts: [
          { text: "Your Next Trip will be start at ", bold: false },
          { text: "tomorrow", bold: true },
        ],
        badge: { hours: "05 hrs", minutes: "10 min" },
      },
    ],
  },
  {
    title: "Yesterday",
    data: [
      {
        id: "3",
        time: "11:02 pm",
        parts: [
          { text: "Your payment for the seat has been ", bold: false },
          { text: "approved", bold: true },
        ],
      },
      {
        id: "4",
        time: "11:02 pm",
        parts: [
          {
            text: "You have earn 20% on your first Book and Earn Reward Today. Keep Going!",
            bold: true,
          },
        ],
      },
    ],
  },
];

function groupByDay(items) {
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  const isSameDay = (a, b) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

  const buckets = { Today: [], Yesterday: [], Earlier: [] };

  items.forEach((item) => {
    const created = item.createdAt ? new Date(item.createdAt) : null;
    if (created && isSameDay(created, today)) buckets.Today.push(item);
    else if (created && isSameDay(created, yesterday)) buckets.Yesterday.push(item);
    else buckets.Earlier.push(item);
  });

  return Object.entries(buckets)
    .filter(([, data]) => data.length)
    .map(([title, data]) => ({ title, data }));
}

export async function fetchUserNotifications(userEmail) {
  if (!userEmail) return STATIC_NOTIFICATION_SECTIONS;

  try {
    const q = query(collection(db, "notifications"), where("userEmail", "==", userEmail));
    const snap = await getDocs(q);
    const rows = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        time: data.time || "",
        parts: data.parts || [{ text: data.message || "New notification", bold: false }],
        badge: data.badge || null,
        createdAt: data.createdAt,
      };
    });

    if (!rows.length) return [];
    rows.sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")));
    return groupByDay(rows);
  } catch (error) {
    console.warn("fetchUserNotifications failed:", error?.message);
    return STATIC_NOTIFICATION_SECTIONS;
  }
}

export async function createNotification({ userEmail, message, parts, time, badge }) {
  if (!userEmail) return null;
  const docRef = await addDoc(collection(db, "notifications"), {
    userEmail,
    message: message || "",
    parts: parts || [{ text: message || "Update", bold: false }],
    time: time || new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
    badge: badge || null,
    createdAt: new Date().toISOString(),
    read: false,
  });
  return docRef.id;
}
