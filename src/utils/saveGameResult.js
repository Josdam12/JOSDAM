// src/utils/saveGameResult.js
import { db } from "../firebase";
import {
  collection,
  addDoc,
  serverTimestamp,
  getDoc,
  doc,
} from "firebase/firestore";

export async function saveGameResult(user, gameType, result) {
  const {
    subject,
    level,
    score,
    total,
    timeTaken = 0,
    year,
    username: resultUsername, // optional override
  } = result;

  const percentage = Math.round((score / total) * 100);
  const timestamp = new Date().toISOString();

  // STEP 1: Resolve username
  let username = resultUsername || "Guest"; // default

  if (user?.uid) {
    try {
      const userDocRef = doc(db, "users", user.uid);
      const userDocSnap = await getDoc(userDocRef);
      if (userDocSnap.exists()) {
        const userData = userDocSnap.data();
        username =
          userData?.username ||
          user.displayName ||
          user.email?.split("@")[0] ||
          "Guest";
      } else {
        username =
          user.displayName ||
          user.email?.split("@")[0] ||
          "Guest";
      }
    } catch (err) {
      console.error("⚠️ Failed to fetch username from users collection:", err);
      username =
        user.displayName ||
        user.email?.split("@")[0] ||
        "Guest";
    }
  }

  // STEP 2: Prepare game result object
  const gameResult = {
    subject,
    score,
    total,
    timeTaken,
    percentage,
    gameType, // "quiz" or "past"
    level: gameType === "quiz" ? level || null : null,
    year: gameType === "past" ? year || null : null,
    username,
    date: serverTimestamp(),
  };

  console.log("📤 Saving result:", gameResult);
  console.log("👤 User object received:", user);
  console.log("👤 UID exists:", !!user?.uid);

  // STEP 3: Save to Firestore or localStorage
  if (user?.uid) {
    const collectionPath =
      gameType === "past"
        ? `users/${user.uid}/pastQuestionResults`
        : `users/${user.uid}/quizResults`;

    try {
      // Save to user-specific results
      await addDoc(collection(db, collectionPath), gameResult);
      console.log("✅ Result saved to Firestore for:", user.uid);

      // Save to global results collection
      await addDoc(collection(db, "results"), gameResult);
      console.log("🌍 Also saved to global 'results' collection.");
    } catch (error) {
      console.error("❌ Error saving to Firestore:", error);
    }
    } else {
    // Guest user — save locally and also to Firestore
    const key =
      gameType === "past"
        ? "pastQuestionResults_guest"
        : "quizResults_guest";

    const prevResults = JSON.parse(localStorage.getItem(key)) || [];

    const localResult = {
      ...gameResult,
      date: timestamp, // override Firestore timestamp with ISO
      userType: "visitor",
      userId: null,
    };

    // Save to localStorage
    localStorage.setItem(key, JSON.stringify([...prevResults, localResult]));
    console.log("🗃️ Result saved to localStorage for guest user.");

    // Also save to Firestore global 'results'
    try {
      await addDoc(collection(db, "results"), {
        ...gameResult,
        userType: "visitor",
        userId: null,
      });
      console.log("🌍 Guest result also saved to Firestore global 'results'.");
    } catch (error) {
      console.error("❌ Error saving guest result to Firestore:", error);
    }
  }

}
