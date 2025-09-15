import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import PastQuestionGame from "../components/PastQuestionGame";

export default function QuestionsPage() {
  const { subjectName, year } = useParams();
  const navigate = useNavigate();
  const [questions, setQuestions] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadQuestions = async () => {
      if (!subjectName || !year) return;

      const filename = `/pastquestions/${subjectName.toLowerCase()}_${year}.json`;

      try {
        const res = await fetch(filename);
        if (!res.ok) throw new Error(`HTTP error ${res.status}`);

        const data = await res.json();

        // Ensure questions array exists
        if (!data?.questions || !Array.isArray(data.questions)) {
          throw new Error("Invalid question format");
        }

        // Map and ensure optional fields have defaults
        const validatedQuestions = data.questions.map((q, idx) => {
          if (
            !q.question ||
            !Array.isArray(q.options) ||
            q.options.length === 0 ||
            !q.options.some(opt => opt.correct === true)
          ) {
            throw new Error(`Invalid question format at index ${idx}`);
          }

          return {
            question: q.question,
            options: q.options,
            equation: q.equation || null,
            image: q.image || null,
            explanation: q.explanation || "",
          };
        });

        setQuestions(validatedQuestions);
      } catch (err) {
        console.error("Failed to load:", filename, err);
        setError(`Could not load ${subjectName} ${year} questions.`);
      }
    };

    loadQuestions();
  }, [subjectName, year]);

  const handleBackToSubject = () => {
    navigate(`/subject/${subjectName}`);
  };

  const handleRestartSetup = () => {
    navigate(`/subjects`);
  };

  if (error) {
    return <p className="p-4 text-red-600">{error}</p>;
  }

  if (!questions) {
    return <p className="p-4">Loading {subjectName} {year} questions...</p>;
  }

  return (
    <div className="p-4">
      <div className="mb-4">
        <button
          onClick={handleBackToSubject}
          className="mr-3 px-3 py-2 bg-gray-200 hover:bg-gray-300 rounded"
        >
          🔙 Back to Year Selection
        </button>
        <button
          onClick={handleRestartSetup}
          className="px-3 py-2 bg-gray-200 hover:bg-gray-300 rounded"
        >
          🔁 Restart Past Question Setup
        </button>
      </div>

      <PastQuestionGame
        questions={questions}
        subject={subjectName}
        year={year}
      />
    </div>
  );
}
