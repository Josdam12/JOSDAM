// src/components/QuizSubjectSelector.jsx

import React from "react";

export default function QuizSubjectSelector({ level, subjects, onSelectSubject }) {
  return (
    <div className="text-center">
      <h2 className="text-2xl font-bold mb-4">
        {level.charAt(0).toUpperCase() + level.slice(1)} Level — Choose a Subject
      </h2>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {subjects.map(subject => (
          <button
            key={subject}
            onClick={() => onSelectSubject(subject)}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            {subject}
          </button>
        ))}
      </div>
    </div>
  );
}
