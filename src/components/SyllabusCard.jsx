import React, { useState, useEffect } from "react";
import { Card, CardContent } from "./ui/card";
import { Button } from "./ui/button";
import syllabusData from "../data/syllabus.json";

const SyllabusCard = () => {
  const [exam, setExam] = useState("jamb");
  const [subject, setSubject] = useState("Chemistry");
  const [topics, setTopics] = useState([]);
  const [downloadUrl, setDownloadUrl] = useState("");

  const exams = Object.keys(syllabusData);
  const subjects = Object.keys(syllabusData[exam] || {});

  useEffect(() => {
    const data = syllabusData[exam]?.[subject];
    setTopics(data?.topics || []);
    setDownloadUrl(data?.downloadUrl || "");
  }, [exam, subject]);

  return (
    <Card className="mt-6 p-4">
      <CardContent>
        <h2 className="text-2xl font-bold mb-4">📘 Exam Syllabus</h2>

        <div className="flex flex-wrap gap-4 mb-4">
          <select
            className="border px-3 py-2 rounded"
            value={exam}
            onChange={(e) => {
              setExam(e.target.value);
              setSubject(Object.keys(syllabusData[e.target.value])[0]);
            }}
          >
            {exams.map((ex) => (
              <option key={ex} value={ex}>
                {ex.toUpperCase()}
              </option>
            ))}
          </select>

          <select
            className="border px-3 py-2 rounded"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          >
            {Object.keys(syllabusData[exam] || {}).map((subj) => (
              <option key={subj} value={subj}>
                {subj}
              </option>
            ))}
          </select>
        </div>

        <div className="mb-4">
          <h3 className="font-semibold">Topics Preview:</h3>
          {topics.length > 0 ? (
            <ul className="list-disc list-inside">
              {topics.map((topic, index) => (
                <li key={index}>{topic}</li>
              ))}
            </ul>
          ) : (
            <p>No topics found for this selection.</p>
          )}
        </div>

        {downloadUrl && (
  <a href={downloadUrl} target="_blank" rel="noopener noreferrer">
    <Button variant="default">📥 Download Full Syllabus</Button>
  </a>
)}
      </CardContent>
    </Card>
  );
};

export default SyllabusCard;
