import React from "react";
import { Link } from "react-router-dom";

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

export default function Subjects() {
  return (
    <div className="p-4 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-6 text-center">Select a Subject</h1>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {subjects.map((subject) => (
          <Link
            key={subject}
            to={`/subject/${subject}`}
            className="block px-4 py-3 text-center bg-blue-600 text-white rounded hover:bg-blue-800 transition"
          >
            {subject}
          </Link>
        ))}
      </div>
    </div>
  );
}
