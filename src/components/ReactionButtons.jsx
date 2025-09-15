// src/components/ReactionButtons.jsx

import React, { useEffect, useState } from "react";
import { doc, getDoc, updateDoc, arrayUnion, arrayRemove } from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../contexts/AuthContext";
import { ThumbsUp, ThumbsDown } from "lucide-react";

export default function ReactionButtons({ docRef }) {
  const { currentUser: user } = useAuth();
  const [likes, setLikes] = useState([]);
  const [hates, setHates] = useState([]);
  const uid = user?.uid;

  useEffect(() => {
    const fetchReactions = async () => {
      try {
        const ref = doc(db, docRef);
        const snap = await getDoc(ref);
        if (snap.exists()) {
          const data = snap.data();
          setLikes(data.likes || []);
          setHates(data.hates || []);
        }
      } catch (err) {
        console.error("Error fetching reactions:", err);
      }
    };

    fetchReactions();
  }, [docRef]);

  const handleReaction = async (type) => {
    if (!uid) return;

    const ref = doc(db, docRef);
    const alreadyLiked = likes.includes(uid);
    const alreadyHated = hates.includes(uid);

    try {
      if (type === "like") {
        if (alreadyLiked) {
          await updateDoc(ref, { likes: arrayRemove(uid) });
          setLikes(likes.filter((id) => id !== uid));
        } else {
          await updateDoc(ref, {
            likes: arrayUnion(uid),
            hates: arrayRemove(uid),
          });
          setLikes([...likes, uid]);
          if (alreadyHated) setHates(hates.filter((id) => id !== uid));
        }
      } else if (type === "hate") {
        if (alreadyHated) {
          await updateDoc(ref, { hates: arrayRemove(uid) });
          setHates(hates.filter((id) => id !== uid));
        } else {
          await updateDoc(ref, {
            hates: arrayUnion(uid),
            likes: arrayRemove(uid),
          });
          setHates([...hates, uid]);
          if (alreadyLiked) setLikes(likes.filter((id) => id !== uid));
        }
      }
    } catch (error) {
      console.error("Error updating reaction:", error);
    }
  };

  return (
    <div className="flex items-center gap-4 text-sm mt-1">
      <button
        onClick={() => handleReaction("like")}
        className={`flex items-center gap-1 text-green-600 ${
          uid && likes.includes(uid) ? "font-bold underline" : ""
        }`}
      >
        <ThumbsUp size={18} /> {likes.length}
      </button>
      <button
        onClick={() => handleReaction("hate")}
        className={`flex items-center gap-1 text-red-600 ${
          uid && hates.includes(uid) ? "font-bold underline" : ""
        }`}
      >
        <ThumbsDown size={18} /> {hates.length}
      </button>
    </div>
  );
}
