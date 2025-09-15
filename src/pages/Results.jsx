// src/pages/Results.jsx
import React, { useEffect, useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { db } from "../firebase";
import {
  collection,
  query,
  where,
  orderBy,
  getDocs,
  getDoc,
  doc,
} from "firebase/firestore";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { format } from "date-fns";
import { toast } from "react-toastify";

const Results = () => {
  const { currentUser } = useAuth();
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchResults = async () => {
      if (!currentUser) return;

      try {
        // ✅ Step 1: Fetch username from Firestore users/{uid}
        const userDocRef = doc(db, "users", currentUser.uid);
        const userDocSnap = await getDoc(userDocRef);

        let username = currentUser.displayName || currentUser.email.split("@")[0];

        if (userDocSnap.exists()) {
          const userData = userDocSnap.data();
          if (userData.username) {
            username = userData.username;
          }
        }

        // ✅ Step 2: Query results using resolved username
        const q = query(
          collection(db, "results"),
          where("username", "==", username),
          orderBy("date", "asc")
        );

        const snapshot = await getDocs(q);
        const data = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        setResults(data);
      } catch (err) {
        console.error("Failed to fetch results:", err);
        toast.error("Failed to load your results.");
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, [currentUser]);

  if (!currentUser) {
    return <p className="text-center mt-10 text-red-600">🔒 You must be logged in to view this page.</p>;
  }

  if (loading) {
    return <p className="text-center mt-10">⏳ Loading results...</p>;
  }

  const sorted = [...results].sort((a, b) => {
    const aDate = a.date?.toDate ? a.date.toDate() : new Date(a.date);
    const bDate = b.date?.toDate ? b.date.toDate() : new Date(b.date);
    return aDate - bDate;
  });

  const graphData = sorted.map((res) => ({
    name: format(res.date?.toDate ? res.date.toDate() : new Date(res.date), "MMM d"),
    percentage: res.percentage,
    gameType: res.gameType,
    subject: res.subject,
  }));

  return (
    <div className="max-w-5xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6 text-center">📊 Your Game Results</h1>

      {/* 📈 Growth Graph */}
      <div className="bg-white rounded shadow p-4 mb-8">
        <h2 className="text-xl font-semibold mb-4">Performance Over Time</h2>
        {graphData.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={graphData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis domain={[0, 100]} />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="percentage" stroke="#8884d8" name="Score %" />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-gray-600">No results yet.</p>
        )}
      </div>

      {/* 📝 Results Table */}
      <div className="bg-white rounded shadow p-4 overflow-x-auto">
        <h2 className="text-xl font-semibold mb-4">Detailed Records</h2>
        {results.length > 0 ? (
          <table className="min-w-full text-sm text-left border">
            <thead>
              <tr className="bg-gray-100 text-gray-700">
                <th className="p-2 border">Date</th>
                <th className="p-2 border">Subject</th>
                <th className="p-2 border">Type</th>
                <th className="p-2 border">Level/Year</th>
                <th className="p-2 border">Score</th>
                <th className="p-2 border">%</th>
                <th className="p-2 border">Time Taken (s)</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((res) => {
                const date = res.date?.toDate
                  ? res.date.toDate()
                  : new Date(res.date);
                return (
                  <tr key={res.id} className="hover:bg-gray-50">
                    <td className="p-2 border">{format(date, "PPP")}</td>
                    <td className="p-2 border">{res.subject}</td>
                    <td className="p-2 border capitalize">{res.gameType}</td>
                    <td className="p-2 border">{res.level || res.year || "—"}</td>
                    <td className="p-2 border">{res.score} / {res.total}</td>
                    <td className="p-2 border">{res.percentage}%</td>
                    <td className="p-2 border">{res.timeTaken}s</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <p>No results to show yet.</p>
        )}
      </div>
    </div>
  );
};

export default Results;
