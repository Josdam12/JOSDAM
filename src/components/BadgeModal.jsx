// components/BadgeModal.jsx
import React, { useEffect } from "react";
import { motion } from "framer-motion";
import { X } from "lucide-react";
import { BADGE_DETAILS } from "../utils/badgeData";
import confetti from "canvas-confetti";

const backdrop = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
};

const modal = {
  hidden: { y: "-100vh", opacity: 0 },
  visible: {
    y: "0",
    opacity: 1,
    transition: { type: "spring", stiffness: 120 },
  },
};

const BadgeModal = ({ badgeId, onClose }) => {
  const badge = BADGE_DETAILS[badgeId];


useEffect(() => {
  // Fire confetti when badge modal mounts
  confetti({
    particleCount: 100,
    spread: 70,
    origin: { y: 0.6 },
  });
}, []);


useEffect(() => {
  if (badgeId) {
    const audio = new Audio("/sounds/badge-unlock.mp3");
    audio.play();
  }
}, [badgeId]);


  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [onClose]);

useEffect(() => {
  const timer = setTimeout(() => {
    onClose();
  }, 5000);
  return () => clearTimeout(timer);
}, [onClose]);


  if (!badge) return null;

  const borderColors = {
    gold: "border-yellow-400",
    silver: "border-gray-400",
    bronze: "border-orange-400",
  };

  const colorClass = borderColors[badge.color] || "border-gray-300";

  return (
    <motion.div
      className="fixed top-0 left-0 w-full h-full bg-black bg-opacity-60 flex justify-center items-center z-50"
      variants={backdrop}
      initial="hidden"
      animate="visible"
      exit="hidden"
    >
      <motion.div
        className={`bg-white rounded-2xl shadow-2xl max-w-sm w-full relative p-6 text-center border-4 ${colorClass}`}
        variants={modal}
      >
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-gray-400 hover:text-black"
        >
          <X size={20} />
        </button>
        <h2 className="text-2xl font-bold mb-4 text-green-600">
          🎉 Badge Unlocked!
        </h2>
        <div className="text-6xl mb-4 animate-bounce">{badge.emoji}</div>
        <p className="text-xl font-semibold">{badge.name}</p>
        <p className="text-sm text-gray-600 mt-2">{badge.description}</p>
      </motion.div>
    </motion.div>
  );
};

export default BadgeModal;
