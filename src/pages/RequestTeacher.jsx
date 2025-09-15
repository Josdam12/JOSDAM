// src/pages/RequestTeacher.jsx
import React, { useState } from "react";
import { db } from "../firebase";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { useAuth } from "../contexts/AuthContext";
import { toast } from "react-toastify";

export default function RequestTeacher() {
  const { currentUser } = useAuth();
  const [subject, setSubject] = useState("");
  const [mode, setMode] = useState("Online");
  const [location, setLocation] = useState("");
  const [notes, setNotes] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!subject) {
      toast.error("Subject is required.");
      return;
    }

    try {
      await addDoc(collection(db, "teacherRequests"), {
        uid: currentUser.uid,
        email: currentUser.email,
        subject,
        mode,
        location: mode === "Physical" ? location : "",
        notes,
        timestamp: serverTimestamp(),
      });

      toast.success("Teacher request sent successfully!");
      setSubject("");
      setMode("Online");
      setLocation("");
      setNotes("");
    } catch (error) {
      console.error("Error sending request:", error);
      toast.error("Failed to send request.");
    }
  };

  return (
    <div className="max-w-xl mx-auto bg-white p-6 shadow rounded mt-4">
      <h2 className="text-xl font-bold mb-4">Request a Teacher</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block mb-1 font-medium">Subject</label>
          <input
            type="text"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full border px-3 py-2 rounded"
            placeholder="e.g. Mathematics"
            required
          />
        </div>

        <div>
          <label className="block mb-1 font-medium">Mode</label>
          <select
            value={mode}
            onChange={(e) => setMode(e.target.value)}
            className="w-full border px-3 py-2 rounded"
          >
            <option value="Online">Online</option>
            <option value="Physical">Physical</option>
          </select>
        </div>

        {mode === "Physical" && (
          <div>
            <label className="block mb-1 font-medium">Location</label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full border px-3 py-2 rounded"
              placeholder="e.g. Lagos, Nigeria"
            />
          </div>
        )}

        <div>
          <label className="block mb-1 font-medium">Additional Notes</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full border px-3 py-2 rounded"
            placeholder="Any extra details..."
            rows={4}
          />
        </div>

        <button
          type="submit"
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
        >
          Send Request
        </button>
      </form>

      {/* ✅ Contact Section */}
      <p className="mt-6 text-center text-gray-600 text-sm">
        Contact: <span className="font-semibold">+2349038148565</span>
      </p>
    </div>
  );
}
