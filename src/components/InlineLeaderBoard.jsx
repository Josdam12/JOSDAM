// components/InlineLeaderboard.jsx
import React, { useEffect, useState } from "react";
import { db } from "../firebase";
import {
  collection,
  query,
  where,
  orderBy,
  limit,
  getDocs,
} from "firebase/firestore";

const InlineLeaderboard = ({
  currentUserId,
  currentUsername,
  gameType,
  levelOrYear,
  currentScore,
  currentTimeTaken,
}) => {
  const [leaders, setLeaders] = useState([]);
  const [userRank, setUserRank] = useState(null);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const resultsRef = collection(db, "results");

        // Main leaderboard query (top 10)
        const leaderboardQuery =
          gameType === "quiz"
            ? query(
                resultsRef,
                where("gameType", "==", "quiz"),
                where("level", "==", levelOrYear),
                orderBy("percentage", "desc"),
                limit(10)
              )
            : query(
                resultsRef,
                where("gameType", "==", "past"),
                where("year", "==", levelOrYear),
                orderBy("percentage", "desc"),
                limit(10)
              );

        const snapshot = await getDocs(leaderboardQuery);
        const leaderboard = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        setLeaders(leaderboard);

        console.log("🏆 Leaderboard fetched:", leaderboard);

        // Check if current user is in top 10
        const inTop10 = leaderboard.some(
          (entry) => entry.username === currentUsername
        );

        // If not, fetch user's actual rank
        if (!inTop10 && currentUsername) {
          const allQuery =
            gameType === "quiz"
              ? query(
                  resultsRef,
                  where("gameType", "==", "quiz"),
                  where("level", "==", levelOrYear),
                  orderBy("percentage", "desc")
                )
              : query(
                  resultsRef,
                  where("gameType", "==", "past"),
                  where("year", "==", levelOrYear),
                  orderBy("percentage", "desc")
                );

          const allSnapshot = await getDocs(allQuery);
          const allData = allSnapshot.docs.map((doc) => doc.data());

          const index = allData.findIndex(
            (entry) => entry.username === currentUsername
          );

          if (index !== -1) {
            setUserRank({
              rank: index + 1,
              ...allData[index],
            });
          }
        }
      } catch (error) {
        console.error("❌ Error loading leaderboard:", error);
      }
    };

    fetchLeaderboard();
  }, [gameType, levelOrYear, currentUsername]);

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}m ${s}s`;
  };

  return (
    <div className="p-4 bg-white rounded-xl shadow-md mt-4">
      <h2 className="text-xl font-bold mb-4 text-center">🏆 Top 10 Leaderboard</h2>

      {leaders.length === 0 ? (
        <p className="text-center text-gray-500">No leaderboard data yet.</p>
      ) : (
        <>
          <div className="grid grid-cols-6 font-bold border-b pb-2 text-sm md:text-base">
            <div>#</div>
            <div>Username</div>
            <div>Score</div>
            <div>{gameType === "quiz" ? "Level" : "Year"}</div>
            <div>Game</div>
            <div>Time</div>
          </div>

          {leaders.map((player, index) => (
            <div
              key={player.id}
              className={`grid grid-cols-6 py-2 border-b text-sm md:text-base ${
                player.username === currentUsername
                  ? "bg-yellow-100 font-semibold"
                  : ""
              }`}
            >
              <div>{index + 1}</div>
              <div>{player.username}</div>
              <div>{player.score}</div>
              <div>{gameType === "quiz" ? player.level : player.year}</div>
              <div>{player.gameType}</div>
              <div>{formatTime(player.timeTaken)}</div>
            </div>
          ))}

          {userRank && (
            <>
              <div className="text-center text-gray-500 my-2">...</div>
              <div
                className="grid grid-cols-6 py-2 border-t border-b bg-blue-50 text-sm md:text-base font-semibold"
              >
                <div>{userRank.rank}</div>
                <div>{userRank.username}</div>
                <div>{userRank.score}</div>
                <div>{gameType === "quiz" ? userRank.level : userRank.year}</div>
                <div>{userRank.gameType}</div>
                <div>{formatTime(userRank.timeTaken)}</div>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
};

export default InlineLeaderboard;
