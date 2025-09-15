// ✅ src/services/auth.js

import { auth, db } from "../firebase";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";

// ✅ Register user and create Firestore document using UID
export const registerUser = async (email, password, username) => {
  const res = await createUserWithEmailAndPassword(auth, email, password);
  const user = res.user;

  const userRef = doc(db, "users", user.uid); // 👈 use UID as doc ID
  await setDoc(userRef, {
	uid: user.uid,
	email: user.email,
	username: username,
	createdAt: new Date(),
  });

  return user;
};

// ✅ Login user
export const loginUser = (email, password) =>
  signInWithEmailAndPassword(auth, email, password);

// ✅ Logout user
export const logoutUser = () => signOut(auth);

// ✅ Optional: Get current user
export const getCurrentUser = () => auth.currentUser;
