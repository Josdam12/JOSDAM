// src/pages/QuizPage.jsx

import React, { useState } from 'react';
import QuizLevelSelector from '../components/QuizLevelSelector';
import QuizSubjectSelector from '../components/QuizSubjectSelector';
import QuizGame from '../components/QuizGame';

export default function QuizPage() {
  const [level, setLevel] = useState(null);
  const [subject, setSubject] = useState(null);

  const subjects = [
    "Mathematics",
    "English Language",
    "Chemistry",
    "Physics",
    "Biology",
    "Economics",
    "Government",
    "Literature in English",
    "CRS",
    "Animal Husbandry",
    "Agricultural Science",
    "Geography",
    "Technical Drawing",
    "Further Mathematics",
    "Data Processing",
    "Computer Studies",
    "Commerce",
    "Financial Accounting"
  ];

  const resetLevel = () => {
    setLevel(null);
    setSubject(null);
  };

  const resetSubject = () => {
    setSubject(null);
  };

  if (!level) {
    return <QuizLevelSelector onSelectLevel={setLevel} />;
  }

  if (!subject) {
    return (
      <div>
        <button onClick={resetLevel} style={{ marginBottom: '1rem' }}>
          🔙 Back to Level Selection
        </button>
        <QuizSubjectSelector
          level={level}
          subjects={subjects}
          onSelectSubject={setSubject}
        />
      </div>
    );
  }

  return (
    <div>
      <div style={{ marginBottom: '1rem' }}>
        <button onClick={resetSubject} style={{ marginRight: '1rem' }}>
          🔙 Back to Subject Selection
        </button>
        <button onClick={resetLevel}>
          🔁 Restart Quiz Setup
        </button>
      </div>
      <QuizGame subject={subject} level={level} />
    </div>
  );
}
