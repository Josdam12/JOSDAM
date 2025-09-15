import React, { useEffect, useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { doc, getDoc, collection, getDocs } from "firebase/firestore";
import { db } from "../firebase";
import { Link } from "react-router-dom";
import { FiUserPlus } from "react-icons/fi";
import SyllabusCard from "../components/SyllabusCard";
import backgroundImage from "../assets/images/background.jpg";
import { BADGE_DETAILS } from "../utils/badgeData";


export default function Dashboard() {
  const { currentUser } = useAuth();
  const [badges, setBadges] = useState([]);
  const [username, setUsername] = useState("");

  useEffect(() => {
    const fetchUserData = async () => {
      if (!currentUser) {
        // Fetch badges from localStorage for guests
        const guestBadges = JSON.parse(localStorage.getItem("badges_guest")) || [];
        setBadges(guestBadges);
        return;
      }

      try {
        // Fetch user info
        const userRef = doc(db, "users", currentUser.uid);
        const userSnap = await getDoc(userRef);

        if (userSnap.exists()) {
          const userData = userSnap.data();
          setUsername(userData.username || currentUser.email.split("@")[0]);
        }

        // Fetch badges from subcollection
        const badgeSnap = await getDocs(collection(db, `users/${currentUser.uid}/badges`));
        const badgeList = badgeSnap.docs.map(doc => doc.data().badgeId);
        setBadges(badgeList);
      } catch (error) {
        console.error("Failed to fetch user data or badges:", error);
      }
    };

    fetchUserData();
  }, [currentUser]);

  return (
    <div
      className="min-h-screen bg-cover bg-center p-4"
      style={{
        backgroundImage: `url(${backgroundImage})`,
        backgroundRepeat: "no-repeat",
        backgroundSize: "cover",
      }}
    >
      <div className="bg-white bg-opacity-80 p-6 rounded-lg shadow-md max-w-4xl mx-auto">
        <h2 className="text-2xl font-semibold mb-2">Dashboard</h2>
        <p className="text-gray-700 mb-6">
          {username === "" ? "Loading..." : (
            <>
              Welcome back{" "}
              <span className="font-bold text-blue-600">{username}</span>!
            </>
          )}
        </p>

        {/* Badge Section */}
        <div className="mt-4">
          <h3 className="text-xl font-semibold mb-2">🎖️ Your Badges</h3>
          {badges.length === 0 ? (
            <p className="text-gray-500">
              You haven’t earned any badges yet. Play games to earn badges!
            </p>
          ) : (
            <div className="flex flex-wrap gap-2 mt-2">
              {badges.map((badge, index) => {
  const details = BADGE_DETAILS[badge] || {};
  const tierColor = {
    gold: "bg-yellow-400 text-yellow-900",
    silver: "bg-gray-300 text-gray-800",
    bronze: "bg-amber-300 text-amber-900",
  }[details.color] || "bg-gray-200 text-gray-800";

  return (
    <div
      key={index}
      className={`p-2 rounded-lg shadow-sm ${tierColor} w-48 text-sm`}
    >
      <div className="flex items-center gap-2 font-bold">
        <span className="text-lg">{details.emoji || "🎖️"}</span>
        {details.name || badge}
      </div>
      <p className="text-xs mt-1">{details.description || "Badge earned."}</p>
    </div>
  );
})}

            </div>
          )}
        </div>

        <SyllabusCard />
      </div>

      {/* Floating Action Button */}
      <Link
        to="/request-teacher"
        className="fixed bottom-6 right-6 z-50 bg-blue-600 hover:bg-blue-700 text-white p-4 rounded-full shadow-lg transition duration-300"
        title="Request a Teacher"
      >
        <FiUserPlus size={24} />
      </Link>
    </div>
  );
}
