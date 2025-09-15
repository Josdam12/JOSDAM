import { db } from "../firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";

export async function saveBadge(user, badgeId) {
  const badge = {
    badgeId,
    date: serverTimestamp(),
  };

  if (user?.uid) {
    try {
      await addDoc(collection(db, `users/${user.uid}/badges`), badge);
      console.log("🏅 Badge saved for user:", badgeId);
    } catch (err) {
      console.error("❌ Failed to save badge:", err);
    }
  } else {
    const key = "badges_guest";
    const prev = JSON.parse(localStorage.getItem(key)) || [];
    if (!prev.includes(badgeId)) {
      localStorage.setItem(key, JSON.stringify([...prev, badgeId]));
      console.log("🏅 Badge saved to localStorage:", badgeId);
    }
  }
}
