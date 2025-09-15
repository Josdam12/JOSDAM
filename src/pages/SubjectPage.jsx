import React from "react";
import { Link, useParams } from "react-router-dom";

export default function SubjectPage() {
  const { subjectName } = useParams();
  const years = Array.from({ length: 15 }, (_, i) => 2010 + i);

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">{subjectName} Past Questions</h1>
      <h2 className="text-xl font-semibold mb-2">Choose Year:</h2>
      <div className="flex flex-wrap gap-2">
        {years.map((year) => (
          <Link
            key={year}
            to={`/questions/${subjectName}/${year}`}
            className="px-3 py-2 bg-blue-600 text-white rounded hover:bg-blue-800"
          >
            {year}
          </Link>
        ))}
      </div>
    </div>
  );
}
