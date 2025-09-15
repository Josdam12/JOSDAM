import { db } from "../firebase";
import {
  collection,
  getDocs,
  query,
  where,
} from "firebase/firestore";

export async function checkIfBadgeExists(user, badgeId) {
  if (user?.uid) {
    const ref = collection(db, `users/${user.uid}/badges`);
    const q = query(ref, where("badgeId", "==", badgeId));
    const snapshot = await getDocs(q);
    return !snapshot.empty;
  } else {
    const badges = JSON.parse(localStorage.getItem("badges_guest")) || [];
    return badges.includes(badgeId);
  }
}
