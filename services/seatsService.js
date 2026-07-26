import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  query,
  where,
} from "firebase/firestore";
import { db } from "../config/firebaseConfig";

const SEAT_MAP = [
  { seatNumber: "01", category: "General", status: "available" },
  { seatNumber: "02", category: "General", status: "booked" },
  { seatNumber: "03", category: "General", status: "available" },
  { seatNumber: "04", category: "Reserved", status: "reserved" },
  { seatNumber: "05", category: "General", status: "available" },
  { seatNumber: "06", category: "Ladies", status: "available" },
  { seatNumber: "07", category: "General", status: "booked" },
  { seatNumber: "08", category: "Ladies", status: "available" },
  { seatNumber: "09", category: "General", status: "available" },
  { seatNumber: "10", category: "Reserved", status: "reserved" },
  { seatNumber: "11", category: "General", status: "available" },
  { seatNumber: "12", category: "Ladies", status: "booked" },
];

const tripKey = (agencyId, date, from, to, time) =>
  `${agencyId}_${date || "na"}_${from || "na"}_${to || "na"}_${time || "na"}`
    .replace(/\s+/g, "")
    .replace(/\//g, "-");

async function seedSeats(docId, agencyId, meta) {
  const seats = SEAT_MAP.map((seat, index) => ({
    id: `${docId}_${seat.seatNumber}`,
    ...seat,
    price: seat.category === "Ladies" ? 3200 : 3000,
    order: index,
  }));

  await setDoc(doc(db, "tripSeats", docId), {
    agencyId: String(agencyId),
    ...meta,
    seats,
    updatedAt: new Date().toISOString(),
  });

  return seats;
}

/**
 * Fetch seats for a trip. Auto-seeds Firestore if the trip has no seat map yet.
 */
export async function fetchTripSeats({ agencyId, date, from, to, time }) {
  const id = tripKey(agencyId, date, from, to, time);
  const ref = doc(db, "tripSeats", id);
  const snap = await getDoc(ref);

  if (snap.exists() && Array.isArray(snap.data()?.seats) && snap.data().seats.length) {
    return snap.data().seats;
  }

  try {
    return await seedSeats(id, agencyId, { date, from, to, time });
  } catch (error) {
    // Offline / permission fallback — still return a usable map
    console.warn("Seat seed failed, using local fallback:", error?.message);
    return SEAT_MAP.map((seat, index) => ({
      id: `local_${seat.seatNumber}`,
      ...seat,
      price: seat.category === "Ladies" ? 3200 : 3000,
      order: index,
    }));
  }
}

export function filterSeats(seats, filterKey) {
  if (!Array.isArray(seats)) return [];
  switch (filterKey) {
    case "booked":
      return seats.filter((s) => s.status === "booked");
    case "reserved":
      return seats.filter((s) => s.status === "reserved");
    case "ladies":
      return seats.filter((s) => s.category === "Ladies");
    case "available":
      return seats.filter((s) => s.status === "available");
    default:
      return seats;
  }
}

export async function markSeatsBooked({ agencyId, date, from, to, time, seatNumbers }) {
  const id = tripKey(agencyId, date, from, to, time);
  const ref = doc(db, "tripSeats", id);
  const snap = await getDoc(ref);
  if (!snap.exists()) return;

  const selected = new Set((seatNumbers || []).map(String));
  const seats = (snap.data().seats || []).map((seat) =>
    selected.has(String(seat.seatNumber))
      ? { ...seat, status: "booked" }
      : seat
  );

  await setDoc(ref, { ...snap.data(), seats, updatedAt: new Date().toISOString() }, { merge: true });
}

export async function getBookingsForUser(userEmail) {
  if (!userEmail) return [];
  const q = query(collection(db, "bookings"), where("userEmail", "==", userEmail));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}
