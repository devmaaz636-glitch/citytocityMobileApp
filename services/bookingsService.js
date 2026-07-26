import {
  addDoc,
  collection,
  getDocs,
  query,
  where,
} from "firebase/firestore";
import { db } from "../config/firebaseConfig";

/** Design fallback shown for guests / unregistered users */
export const STATIC_BOOKINGS = [
  {
    id: "1",
    company: "SkyLine Express",
    companyLogo: null,
    seatType: "VIP Seats",
    departureTime: "8:00 AM",
    arrivalTime: "11:24 PM",
    duration: "15hrs 24min",
    from: "Karachi",
    to: "Lahore",
    seats: "2 Seats",
    fare: "2,200 PKR",
    status: "upcoming",
  },
  {
    id: "2",
    company: "City Connect",
    companyLogo: null,
    seatType: "Standard",
    departureTime: "10:30 AM",
    arrivalTime: "2:10 PM",
    duration: "3hrs 40min",
    from: "Lahore",
    to: "Islamabad",
    seats: "1 Seat",
    fare: "1,500 PKR",
    status: "upcoming",
  },
  {
    id: "3",
    company: "Metro Transit",
    companyLogo: null,
    seatType: "Standard",
    departureTime: "6:00 PM",
    arrivalTime: "9:30 PM",
    duration: "3hrs 30min",
    from: "Islamabad",
    to: "Peshawar",
    seats: "3 Seats",
    fare: "1,800 PKR",
    status: "completed",
  },
  {
    id: "4",
    company: "Sowari Pk",
    companyLogo: null,
    seatType: "VIP Seats",
    departureTime: "9:00 AM",
    arrivalTime: "1:00 PM",
    duration: "4hrs 00min",
    from: "Gilgit",
    to: "Skardu",
    seats: "2 Seats",
    fare: "2,000 PKR",
    status: "canceled",
  },
];

export async function fetchUserBookings(userEmail) {
  if (!userEmail) return STATIC_BOOKINGS;

  try {
    const q = query(
      collection(db, "bookings"),
      where("userEmail", "==", userEmail)
    );
    const snap = await getDocs(q);
    const rows = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    if (!rows.length) return [];
    return rows.sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")));
  } catch (error) {
    console.warn("fetchUserBookings failed:", error?.message);
    return STATIC_BOOKINGS;
  }
}

export async function createBooking(payload) {
  const docRef = await addDoc(collection(db, "bookings"), {
    ...payload,
    status: payload.status || "upcoming",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });
  return docRef.id;
}
