// src/components/QuizLevelSelector.jsx

import React from "react";

export default function QuizLevelSelector({ onSelectLevel }) {
  const levels = ["easy", "medium", "hard"];

  return (
    <div>
      <h2 className="text-xl font-bold mb-4">Select Difficulty Level</h2>
      <div className="flex flex-col sm:flex-row gap-4">
        {levels.map((level) => (
          <button
            key={level}
            onClick={() => onSelectLevel(level)}
            className="flex-1 p-4 bg-blue-600 text-white rounded shadow hover:bg-blue-700 transition"
          >
            {level.charAt(0).toUpperCase() + level.slice(1)}
          </button>
        ))}
      </div>
    </div>
  );
}
