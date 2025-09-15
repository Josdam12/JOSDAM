import React, { createContext, useContext, useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../firebase";

// 1️⃣ Define context shape
const AuthContext = createContext({
  currentUser: null,
  loading: true,
});

// 2️⃣ Hook for components
export const useAuth = () => useContext(AuthContext);

// 3️⃣ Provider
export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Listen for auth state
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  // Only render children once auth state is known
  return (
    <AuthContext.Provider value={{ currentUser, loading }}>
      {loading ? null : children}
    </AuthContext.Provider>
  );
}
