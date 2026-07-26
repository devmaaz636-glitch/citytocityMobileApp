import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  query,
  where,
  orderBy,
} from "firebase/firestore";
import { db } from "../config/firebaseConfig";

const DEMO_TEAM = [
  {
    id: "1",
    name: "David Warner",
    platform: "Twitter",
    date: "07/03/2023",
    avatar: "https://i.pravatar.cc/150?img=12",
    amount: 4500,
  },
  {
    id: "2",
    name: "Kainat Ali",
    platform: "Facebook",
    date: "07/03/2023",
    avatar: "https://i.pravatar.cc/150?img=5",
    amount: 3200,
  },
  {
    id: "3",
    name: "David Warner",
    platform: "Twitter",
    date: "07/03/2023",
    avatar: "https://i.pravatar.cc/150?img=33",
    amount: 5100,
  },
  {
    id: "4",
    name: "Kainat Ali",
    platform: "Facebook",
    date: "07/03/2023",
    avatar: "https://i.pravatar.cc/150?img=9",
    amount: 2800,
  },
  {
    id: "5",
    name: "David Warner",
    platform: "Twitter",
    date: "07/03/2023",
    avatar: "https://i.pravatar.cc/150?img=15",
    amount: 3900,
  },
  {
    id: "6",
    name: "Kainat Ali",
    platform: "Facebook",
    date: "07/03/2023",
    avatar: "https://i.pravatar.cc/150?img=20",
    amount: 3695,
  },
];

function earningsDocId(userKey) {
  return String(userKey || "guest").replace(/[^a-zA-Z0-9_-]/g, "_");
}

async function seedEarnings(userKey) {
  const id = earningsDocId(userKey);
  const totalEarnings = DEMO_TEAM.reduce((sum, m) => sum + m.amount, 0);
  const payload = {
    userKey: id,
    totalEarnings,
    currency: "PKR",
    teamMembers: DEMO_TEAM,
    updatedAt: new Date().toISOString(),
  };
  await setDoc(doc(db, "earnings", id), payload);
  return payload;
}

/**
 * Fetch earnings + team members for the signed-in user.
 * Seeds Firestore on first visit so the UI always has data.
 */
export async function fetchEarnings(userEmail) {
  const id = earningsDocId(userEmail || "guest");
  const ref = doc(db, "earnings", id);

  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      return snap.data();
    }
    return await seedEarnings(id);
  } catch (error) {
    console.warn("Earnings fetch failed, using local fallback:", error?.message);
    const totalEarnings = DEMO_TEAM.reduce((sum, m) => sum + m.amount, 0);
    return {
      userKey: id,
      totalEarnings,
      currency: "PKR",
      teamMembers: DEMO_TEAM,
    };
  }
}

export async function requestCashOut(userEmail, amount) {
  const id = earningsDocId(userEmail || "guest");
  await setDoc(
    doc(collection(db, "cashOutRequests"), `${id}_${Date.now()}`),
    {
      userKey: id,
      userEmail: userEmail || null,
      amount,
      status: "pending",
      createdAt: new Date().toISOString(),
    }
  );
  return { ok: true };
}

export async function listCashOutRequests(userEmail) {
  const id = earningsDocId(userEmail || "guest");
  try {
    const q = query(
      collection(db, "cashOutRequests"),
      where("userKey", "==", id),
      orderBy("createdAt", "desc")
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } catch {
    return [];
  }
}
